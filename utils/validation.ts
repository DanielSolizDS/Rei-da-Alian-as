import { z } from 'zod';

const ALLOWED_MP_HOSTS = [
  'mercadopago.com.br',
  'www.mercadopago.com.br',
  'mpago.la',
  'link.mercadopago.com.br',
  'checkout.mercadopago.com.br',
  'www.mercadopago.com',
];

export function isValidMercadoPagoLink(urlStr: string): boolean {
  if (!urlStr.trim()) return false;
  try {
    const url = new URL(urlStr.trim());
    if (url.protocol !== 'https:') return false;
    const host = url.hostname.toLowerCase();
    return ALLOWED_MP_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(urlStr: string | undefined | null): string | null {
  if (!urlStr) return null;
  const trimmed = urlStr.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const quoteCheckoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(3, 'Informe seu nome completo (mínimo 3 caracteres).')
    .max(120, 'Nome muito longo.'),
  customerPhone: z
    .string()
    .trim()
    .min(10, 'Informe um telefone ou WhatsApp válido com DDD.')
    .max(25, 'Telefone inválido.')
    .refine((val) => val.replace(/\D/g, '').length >= 10, {
      message: 'Informe ao menos 10 dígitos incluindo DDD.',
    }),
  customerEmail: z
    .string()
    .trim()
    .email('Informe um e-mail válido.')
    .optional()
    .or(z.literal('')),
  customerCity: z.string().trim().max(100, 'Cidade muito longa.').optional().or(z.literal('')),
  weddingDate: z.string().trim().optional().or(z.literal('')),
  notes: z.string().trim().max(1000, 'Máximo de 1000 caracteres.').optional().or(z.literal('')),
  lgpdConsent: z.boolean().refine((v) => v === true, {
    message: 'Confirme a ciência sobre o uso dos dados para elaboração do orçamento.',
  }),
});

export type QuoteCheckoutFormValues = z.infer<typeof quoteCheckoutSchema>;

export const productFormSchema = z.object({
  sku: z.string().trim().min(2, 'Código/SKU obrigatório.').max(40),
  name: z.string().trim().min(3, 'Nome do produto obrigatório.').max(140),
  categoryId: z.string().min(1, 'Selecione uma categoria.'),
  collectionId: z.string().min(1, 'Selecione uma coleção.'),
  shortDescription: z.string().trim().min(10, 'Descrição resumida obrigatória.').max(300),
  fullDescription: z.string().trim().min(15, 'Descrição detalhada obrigatória.').max(4000),
  priceMode: z.enum(['fixed', 'starting_at', 'on_request']),
  priceUnit: z.enum(['pair', 'unit']),
  price: z.number().nonnegative().nullable(),
  promotionalPrice: z.number().nonnegative().nullable(),
  internalCost: z.number().nonnegative().nullable(),
  goldType: z.string().trim().min(2),
  goldPurity: z.number().min(0.1).max(1),
  goldColor: z.enum(['Ouro Amarelo', 'Ouro Branco', 'Ouro Rosé', 'Bicolor', 'Tricolor']),
  model: z.enum(['Tradicional', 'Reta', 'Anatômica', 'Abaulada', 'Trabalhada', 'Personalizada']),
  estimatedWeightGrams: z.number().nonnegative(),
  widthMm: z.number().positive(),
  thicknessMm: z.number().positive(),
  finish: z.enum(['Polido', 'Fosco', 'Escovado', 'Diamantado', 'Misto']),
  internalProfile: z.enum(['Anatômico', 'Tradicional', 'Conforto']),
  stoneType: z.enum(['Sem pedras', 'Zircônia', 'Diamante', 'Outro']),
  madeToOrder: z.boolean(),
  productionDays: z.number().int().nonnegative(),
  availability: z.enum(['in_stock', 'made_to_order', 'unavailable']),
  status: z.enum(['active', 'inactive', 'archived']),
  isFeatured: z.boolean(),
  isNew: z.boolean(),
});
