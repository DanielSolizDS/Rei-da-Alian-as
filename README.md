# Rei das Alianças — Plataforma Digital de Joalheria (MVP 1.0)

Aplicação web responsiva e modular para e-commerce consultivo de alta joalheria, configurador sob medida de alianças de ouro, gestão de orçamentos (CRM) e painel administrativo completo em Português do Brasil (`pt-BR`, `BRL`).

---

## 1. Arquitetura do Projeto

- **Frontend (SPA):** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Zustand, React Hook Form + Zod, Recharts e Lucide React.
- **Persistência Local (MVP 1.0):**
  - `LocalStorage` versionado com prefixo `rda:v1:` para catálogo, categorias, coleções, personalizações, orçamentos, clientes, pedidos, movimentações de estoque, parâmetros do ouro e configurações visuais (rascunho, publicado e histórico).
  - `IndexedDB` (`rda_media_db_v1`) para armazenamento binário de imagens e vídeos enviados na Central de Mídia, evitando estouro de cota do `localStorage`.
  - Camada de abstração (`src/repositories/`) preparada para substituição por banco de dados remoto (Fase 2).
- **Backend Express (`server.ts`, porta `3000`):**
  - Serve o frontend (middleware Vite em desenvolvimento e `dist/` em produção).
  - Gerencia sessão administrativa em memória via hash `scrypt` e tokens Bearer efêmeros.
  - Proxy seguro para assistente editorial opcional via `@google/genai` (chave exclusiva no servidor).
  - Endpoints preparados para Mercado Pago Checkout Pro e Webhook assinado (ativados apenas mediante credenciais válidas e persistência server-side).

---

## 2. Como Executar Localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie o servidor de desenvolvimento (frontend + backend na porta `3000`):
   ```bash
   npm run dev
   ```
3. Para compilar para produção e executar o servidor:
   ```bash
   npm run build
   npm start
   ```
4. Para executar a suíte de testes unitários e validação de tipos:
   ```bash
   npx tsx src/tests/runTests.ts
   npm run lint
   ```

---

## 3. O que já está implementado no MVP 1.0

- **Vitrine Pública (`/`):** Hero editorial personalizável, benefícios institucionais, categorias, modelos em destaque (excluindo itens marcados como rascunho/inativos), coleções especiais, processo artesanal e FAQ. Avaliações de clientes ficam ocultas automaticamente até existirem depoimentos reais cadastrados.
- **Catálogo (`/catalogo`) & Detalhes (`/produto/:slug`):** Filtros combináveis (categoria, tipo/teor, cor do ouro, modelo, largura, acabamento, faixa de preço e disponibilidade), ordenação, visualização rápida (Quick View), gravação personalizada e seleção de aros 10 ao 35.
- **Configurador Personalizado (`/personalizar`):** Escolha em etapas de unidade ou par, metal, modelo, largura, espessura, acabamento, pedras, aros individuais e gravação interna com resumo técnico imediato.
- **Guia de Medidas (`/guia-de-medidas`):** Tabela oficial brasileira (aros 10–35) com conversor por circunferência (mm) e diâmetro interno (mm).
- **Sacola & Solicitação de Orçamento (`/orcamento`):** Geração de código único `RDA-AAAA-NNNNN`, validação LGPD com Zod, persistência local e abertura do WhatsApp oficial (`wa.me`) com resumo formatado.
- **Painel Administrativo (`/admin`):**
  - Dashboard operacional com métricas reais locais (zero dados comerciais fabricados).
  - CRUD completo de Produtos, ações em lote, importação/exportação CSV (sem vazar custos internos em exportações públicas) e remoção em 1 clique dos 12 modelos demonstrativos (`isDemo: true`).
  - Gestão de Categorias, Coleções e Variantes do Configurador.
  - CRM de Orçamentos com funil completo, histórico de alterações, conversão em pedido e geração de proposta comercial imprimível em PDF.
  - Gestão de Pedidos, Estoque (bloqueio contra saldo negativo) e Base Local de Clientes (exclusão individual LGPD).
  - Central de Mídia (IndexedDB + editor de recorte/brilho/contraste/compressão em canvas).
  - Editor Visual & Banners com pré-visualização Desktop/Tablet/Mobile, rascunho, publicação local e restauração de versões.
  - Calculadora de Precificação do Ouro (18K/14K/10K/24K) separando margem sobre venda de markup sobre custo, sem alterar preços públicos sem aprovação explícita.
  - Central de Integrações (status reais verificados), Configurações da Empresa e Backup Completo / Restauração JSON (incluindo mídias do IndexedDB).

---

## 4. Acesso Administrativo e Limitações do Modo Local

- Acesse `/admin` pelo link discreto **Área Administrativa** no rodapé ou diretamente pela URL `/admin`.
- **Com servidor (`server.ts`) ativo:** Se `ADMIN_PASSCODE` estiver definido nas variáveis de ambiente, digite essa senha. Caso contrário, no primeiro acesso será solicitado o cadastro de uma senha administrativa (armazenada com hash `scrypt` na memória da sessão atual do servidor).
- **Em contexto estático sem servidor:** O sistema oferece o **Modo Demonstração Local** com aviso explícito de que dados e edições ficam salvos apenas no navegador e origem atuais (`localStorage` + `IndexedDB`).
- **Limitações esperadas do MVP Local:** Orçamentos enviados por clientes em outros dispositivos não aparecem automaticamente no painel local; utilize a exportação de backup em **Backup & Exportação** antes de limpar os dados do navegador.

---

## 5. Variáveis de Ambiente (`.env.example`)

| Variável | Obrigatória | Finalidade |
| --- | --- | --- |
| `ADMIN_PASSCODE` | Recomendada | Senha administrativa fixa validada no servidor |
| `GEMINI_API_KEY` | Opcional | Chave server-side para o Assistente Editorial IA no `/admin` |
| `MERCADO_PAGO_ACCESS_TOKEN` | Opcional (Fase 2) | Token privado Mercado Pago no servidor |
| `MERCADO_PAGO_WEBHOOK_SECRET` | Opcional (Fase 2) | Segredo para validação HMAC-SHA256 dos webhooks |
| `MERCADO_PAGO_ENV` | Opcional | `sandbox` ou `production` |
| `APP_URL` | Opcional | URL pública base da aplicação |

> Nunca armazene chaves privadas ou tokens de API no código frontend ou no `localStorage`.

---

## 6. Procedimentos de Backup e Integração

### Backup e Restauração
1. No painel `/admin`, acesse **Backup & Exportação**.
2. Clique em **Exportar Backup Completo (JSON)** para baixar todos os dados comerciais, configurações e mídias em Base64.
3. Para restaurar em outro navegador, utilize **Importar Backup (JSON)** ou faça a exportação pública (**Editor Visual > Exportar Vitrine Pública**) quando desejar compartilhar apenas o catálogo sem custos internos.

### Pagamentos Mercado Pago (3 Modos)
- **Modo 1 — Somente Orçamento (Padrão):** Sem cobrança automática; atendimento via WhatsApp e aprovação manual.
- **Modo 2 — Link de Pagamento:** Valida e associa links HTTPS oficiais (`mercadopago.com.br` ou `mpago.la`) manualmente a orçamentos/pedidos.
- **Modo 3 — Checkout Pro (API):** As rotas `/api/payments/*` no `server.ts` validam credenciais e assinaturas de webhook, permanecendo desabilitadas até que os pedidos sejam persistidos em banco compartilhado no servidor (Fase 2).

### Migração para Banco Compartilhado (Fase 2)
Substitua as implementações de `LocalStorageCollectionRepo` e `IndexedDbMediaRepository` em `src/repositories/` por clientes HTTP/SQL apontando para API autenticada no backend, preservando os contratos definidos em `src/repositories/interfaces.ts`.
