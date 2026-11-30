# Vitrine publicada — Rei das Alianças
A vitrine estática utiliza HTML/CSS, JavaScript e Three.js empacotado pelo Bun. Os arquivos React originais permanecem no repositório e não são usados por esta publicação.
- O hero usa uma única rotina de renderização, scroll nativo, fallback fotográfico, controle de movimento e pausa fora da tela.
- O editor local é apenas um protótipo no navegador, sem autenticação, sincronização, pagamento ou armazenamento de credenciais.
- Produtos e simulação 3D são ilustrativos. Preços não confirmados ficam sob consulta. O formulário abre uma solicitação no WhatsApp.
- Build e publicação: workflow hero-background.yml. Smoke tests: storefront/smoke.mjs e storefront/browser-smoke.mjs.

## Fundo cinematográfico (V5)
Vídeo ilustrativo: Wedding rings in the dark, Khursandchik Yuldashov, Pexels: https://www.pexels.com/video/wedding-rings-in-the-dark-9206885/ . Licença: https://www.pexels.com/license/ . O build baixa o clipe e produz MP4 silenciosos para desktop e mobile. A vitrine utiliza parallax e movimento fotográfico; o modelo Three.js permanece no código, porém não é carregado nesta versão. Se reprodução estiver indisponível, permanece a foto local.

## Publicação ativa
Apenas `.github/workflows/hero-background.yml` publica a vitrine. Workflows históricos foram preservados em `docs/workflows-archive/`, fora do diretório executável. O React original continua em desenvolvimento e não foi declarado aprovado. O vídeo é disponibilizado em WebM (VP9) e MP4 (H.264), com variantes para celular. O teste no navegador exige reprodução efetiva e valida navegação, filtros, editor local e responsividade antes de publicar.

## Fundo Eternidade (V9)
O fundo usa a fotografia ilustrativa de duas alianças já presente no repositório. O workflow renderiza um movimento de câmera cíclico de oito segundos (MP4/WebM), sem baixar vídeo externo. O parallax é aplicado pela rotina existente e a composição vertical é alinhada à área de respiro do hero. Não é um modelo 3D nem uma filmagem das peças reais da loja.

## Signature V10
Visual inspirado nas referências fornecidas: duas alianças tridimensionais, fotografia de apoio, título à esquerda, produto à direita, seis categorias e navegação horizontal em desktop. Menu lateral permanece disponível. Cena 3D é ilustrativa e tem fallback fotográfico; preços não confirmados continuam sob consulta.

## V13 — revisão comercial solicitada pelo cliente
A vitrine oferece exclusivamente alianças de moeda antiga e prata, com referências ilustrativas (SVG e 3D, sem afirmar composição, teor, estoque, preço ou fotografia real). As imagens antigas e configurações de demonstração foram preservadas no histórico, mas não integram o build atual. A marca tipográfica é provisória até receber o logotipo oficial. Foram mantidos o catálogo, navegação, personalização, WhatsApp e editor local. O novo armazenamento local evita que textos comerciais antigos retornem no banner. O teste verifica filtros e seleção de material no formulário.

## V14 — fotografias reais
Sem imagens generativas, SVG de produtos ou WebGL no banner. Fotos de referência provenientes de Pexels (Merlin Lightpainting, Nataliya Vaitkevich, skywhspr) e Museums Victoria (aliança histórica de 1935, coleção Trevor Hancock e Mark Dale; fotógrafo Rodney Start, CC BY 4.0). Créditos e links no rodapé. A linha moeda antiga usa uma única foto histórica de referência, não o estoque da loja. O build baixa e verifica JPEGs localmente antes de publicar; navegação, orçamento e layout são preservados. Fotos oficiais do cliente ainda são necessárias para substituir referências e confirmar acabamentos.

## V15 — tolerância a bloqueio da fonte fotográfica
O download do Museums Victoria falhou com HTTP 403. A referência de moeda foi substituída pela fotografia de The Portable Antiquities Scheme / Philip Smither (CC BY 2.0) no Wikimedia Commons. Se esta fonte também estiver indisponível, a área mostra explicitamente 'Foto do modelo pendente', sem fabricar imagens ou substituir por ouro. As fotos restantes, navegação, orçamento e responsividade continuam sujeitos aos testes obrigatórios.
