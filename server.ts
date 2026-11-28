import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import express, { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// In-memory auth session store (ephemeral per server process in MVP)
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const activeTokens = new Map<string, { expiresAt: number }>();

let claimedPasscode: { salt: string; hashHex: string } | null = null;
const processedWebhookEvents = new Set<string>();
const aiRateLimitMap = new Map<string, { count: number; resetAt: number }>();

function sha256Buffer(input: string): Buffer {
  return crypto.createHash('sha256').update(input, 'utf8').digest();
}

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = sha256Buffer(a);
  const bufB = sha256Buffer(b);
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyClaimedPasscode(passcode: string): boolean {
  if (!claimedPasscode) return false;
  const derived = crypto.scryptSync(passcode, claimedPasscode.salt, 64);
  const stored = Buffer.from(claimedPasscode.hashHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function issueSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeTokens.set(token, { expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Autenticação administrativa necessária.' });
    return;
  }
  const session = activeTokens.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) activeTokens.delete(token);
    res.status(401).json({ error: 'Sessão administrativa expirada ou inválida.' });
    return;
  }
  next();
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const passcodeBodySchema = z.object({
  passcode: z.string().min(6, 'A senha deve ter ao menos 6 caracteres.').max(128),
});

const aiGenerateSchema = z.object({
  task: z.enum([
    'product_description',
    'improve_title',
    'campaign_copy',
    'collection_names',
    'instagram_caption',
    'whatsapp_script',
    'seo_keywords',
    'proposal_assist',
    'image_concept',
    'storefront_tips',
  ]),
  context: z.string().trim().min(3, 'Informe o contexto mínimo.').max(2000),
});

const createPreferenceSchema = z.object({
  orderId: z.string().trim().min(2).max(64),
  payerEmail: z.string().email().optional(),
});

const TASK_PROMPTS: Record<z.infer<typeof aiGenerateSchema>['task'], string> = {
  product_description:
    'Redija uma descrição comercial sofisticada para joalheria de alto padrão (pt-BR), destacando elegância e conforto sem inventar quilatagem, peso, pedras ou garantias não informados.',
  improve_title:
    'Sugira 3 variações refinadas de título comercial para esta aliança (pt-BR), mantendo fidelidade estrita às características fornecidas.',
  campaign_copy:
    'Crie uma chamada curta e elegante de campanha sazonal para vitrine de joalheria (pt-BR).',
  collection_names:
    'Sugira 5 nomes autorais e elegantes para coleção de alianças em português brasileiro.',
  instagram_caption:
    'Escreva uma legenda refinada para Instagram de joalheria em português brasileiro com chamada discreta para atendimento consultivo.',
  whatsapp_script:
    'Redija uma mensagem cordial e consultiva de atendimento via WhatsApp para cliente interessado em alianças.',
  seo_keywords:
    'Liste de 8 a 12 palavras-chave e termos de busca relevantes para SEO em português brasileiro.',
  proposal_assist:
    'Elabore um texto introdutório cortês e claro para acompanhar uma proposta comercial de alianças.',
  image_concept:
    'Descreva uma direção de arte fotográfica editorial para estúdio de alta joalheria (iluminação, superfície e enquadramento).',
  storefront_tips:
    'Forneça 3 recomendações objetivas de organização visual e merchandising para vitrine digital de alianças.',
};

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health & real server capability discovery
  app.get('/api/health', (_req, res) => {
    res.json({
      serverOnline: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      mercadoPagoConfigured: Boolean(process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim()),
      mercadoPagoEnv:
        process.env.MERCADO_PAGO_ENV === 'production' ? 'production' : 'sandbox',
      adminPasscodeFromEnv: Boolean(process.env.ADMIN_PASSCODE?.trim()),
      adminPasscodeClaimed: Boolean(claimedPasscode),
    });
  });

  // First-run passcode claim (when ADMIN_PASSCODE env is not configured)
  app.post('/api/admin/auth/claim', (req, res) => {
    if (process.env.ADMIN_PASSCODE?.trim()) {
      res.status(409).json({
        error: 'Senha administrativa já configurada via variável de ambiente.',
      });
      return;
    }
    if (claimedPasscode) {
      res.status(409).json({
        error: 'Senha administrativa já cadastrada nesta sessão do servidor.',
      });
      return;
    }
    const parsed = passcodeBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hashHex = crypto.scryptSync(parsed.data.passcode, salt, 64).toString('hex');
    claimedPasscode = { salt, hashHex };
    const token = issueSessionToken();
    res.json({ token });
  });

  // Admin login
  app.post('/api/admin/auth/login', (req, res) => {
    const parsed = passcodeBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Informe uma senha válida.' });
      return;
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const valid = envPasscode
      ? timingSafeCompare(parsed.data.passcode, envPasscode)
      : verifyClaimedPasscode(parsed.data.passcode);

    if (!valid) {
      res.status(401).json({ error: 'Senha administrativa incorreta.' });
      return;
    }
    const token = issueSessionToken();
    res.json({ token });
  });

  app.post('/api/admin/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) activeTokens.delete(token);
    res.json({ ok: true });
  });

  // Optional Gemini Editorial Assistant (Admin-only, server-side API key)
  app.post('/api/ai/generate', requireAdminAuth, async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Assistente Gemini não configurado no servidor (GEMINI_API_KEY ausente).',
      });
      return;
    }

    const clientKey = req.ip || 'admin';
    const now = Date.now();
    const rl = aiRateLimitMap.get(clientKey);
    if (rl && rl.resetAt > now) {
      if (rl.count >= 25) {
        res.status(429).json({
          error: 'Limite temporário de solicitações atingido. Aguarde alguns instantes.',
        });
        return;
      }
      rl.count += 1;
    } else {
      aiRateLimitMap.set(clientKey, { count: 1, resetAt: now + 10 * 60 * 1000 });
    }

    const parsed = aiGenerateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Requisição inválida.' });
      return;
    }

    try {
      const instruction =
        'Você é o redator editorial da joalheria brasileira Rei das Alianças. ' +
        'Escreva exclusivamente em português brasileiro elegante, claro e verdadeiro. ' +
        'NUNCA invente especificações técnicas, peso em gramas, pureza do ouro, pedras preciosas, ' +
        'certificações, depoimentos de clientes ou preços que não tenham sido explicitamente informados no contexto. ' +
        'Entregue apenas o rascunho solicitado para revisão humana.';

      const prompt = `${TASK_PROMPTS[parsed.data.task]}\n\nContexto fornecido pela equipe:\n${parsed.data.context}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: instruction,
        },
      });

      const text = response.text?.trim() || '';
      if (!text) {
        res.status(502).json({ error: 'O modelo não retornou conteúdo utilizável.' });
        return;
      }
      res.json({ text });
    } catch (err) {
      console.error('Gemini API request failed:', err instanceof Error ? err.message : err);
      res.status(502).json({
        error: 'Não foi possível gerar sugestão no momento. Verifique a chave GEMINI_API_KEY no servidor.',
      });
    }
  });

  // Mercado Pago Checkout Pro (Mode 3) — Disabled safely unless configured with server DB & credentials
  app.post('/api/payments/create-preference', requireAdminAuth, async (req, res) => {
    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim();
    if (!accessToken) {
      res.status(503).json({
        error:
          'Integração Mercado Pago não configurada no servidor (MERCADO_PAGO_ACCESS_TOKEN ausente). Utilize o Modo 1 (Orçamento) ou Modo 2 (Link oficial HTTPS).',
      });
      return;
    }

    const parsed = createPreferenceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Identificador de pedido inválido.' });
      return;
    }

    // Security safeguard: never accept arbitrary client-side prices to generate payment preferences.
    // Phase 2 requires persisting authoritative order totals in a shared server database before activating Checkout Pro.
    res.status(501).json({
      error:
        'Para emitir preferências Checkout Pro com segurança, os valores dos pedidos devem residir em banco de dados no servidor (Fase 2). No MVP 1.0 local, utilize o Modo 2 (Link de Pagamento oficial do painel Mercado Pago).',
    });
  });

  // Mercado Pago Webhook endpoint (validates HMAC signature & confirms status directly with MP API)
  app.post('/api/payments/webhook', async (req, res) => {
    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim();
    const webhookSecret = process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim();
    if (!accessToken) {
      res.status(503).json({ error: 'Mercado Pago não configurado.' });
      return;
    }

    const paymentId =
      typeof req.body?.data?.id === 'string' || typeof req.body?.data?.id === 'number'
        ? String(req.body.data.id)
        : typeof req.query['data.id'] === 'string'
          ? req.query['data.id']
          : '';

    if (!paymentId || !/^[a-zA-Z0-9_-]{1,64}$/.test(paymentId)) {
      res.status(400).json({ error: 'Payload de webhook inválido.' });
      return;
    }

    if (webhookSecret) {
      const signatureHeader = String(req.headers['x-signature'] || '');
      const requestIdHeader = String(req.headers['x-request-id'] || '');
      const parts = Object.fromEntries(
        signatureHeader.split(',').map((p) => {
          const [k, v] = p.split('=').map((s) => s.trim());
          return [k, v];
        })
      );
      if (!parts.ts || !parts.v1) {
        res.status(401).json({ error: 'Assinatura do webhook ausente.' });
        return;
      }
      const manifest = `id:${paymentId};request-id:${requestIdHeader};ts:${parts.ts};`;
      const expected = crypto
        .createHmac('sha256', webhookSecret)
        .update(manifest)
        .digest('hex');
      if (!timingSafeCompare(parts.v1, expected)) {
        res.status(401).json({ error: 'Assinatura do webhook inválida.' });
        return;
      }
    }

    const eventKey = `${req.body?.type || 'payment'}:${paymentId}`;
    if (processedWebhookEvents.has(eventKey)) {
      res.json({ ok: true, deduplicated: true });
      return;
    }

    try {
      const mpRes = await fetch(
        `https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!mpRes.ok) {
        res.status(502).json({ error: 'Falha ao consultar pagamento no Mercado Pago.' });
        return;
      }
      const mpData = (await mpRes.json()) as { status?: string; status_detail?: string };
      processedWebhookEvents.add(eventKey);
      res.json({
        ok: true,
        paymentId,
        status: mpData.status || 'unknown',
        statusDetail: mpData.status_detail,
      });
    } catch {
      res.status(502).json({ error: 'Erro ao verificar pagamento no Mercado Pago.' });
    }
  });

  app.get('/api/payments/status/:id', requireAdminAuth, async (req, res) => {
    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim();
    if (!accessToken) {
      res.status(503).json({
        error: 'Mercado Pago não configurado no servidor (MERCADO_PAGO_ACCESS_TOKEN ausente).',
      });
      return;
    }
    const id = req.params.id;
    if (!id || !/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
      res.status(400).json({ error: 'ID de pagamento inválido.' });
      return;
    }
    try {
      const mpRes = await fetch(
        `https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!mpRes.ok) {
        res.status(502).json({ error: 'Não foi possível consultar o pagamento.' });
        return;
      }
      const mpData = (await mpRes.json()) as { status?: string; status_detail?: string };
      res.json({
        status: mpData.status || 'unknown',
        statusDetail: mpData.status_detail,
      });
    } catch {
      res.status(502).json({ error: 'Falha de rede ao consultar o Mercado Pago.' });
    }
  });

  // Frontend Vite middleware (dev) or static bundle (prod)
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build dist/index.html não encontrado.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rei das Alianças server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
