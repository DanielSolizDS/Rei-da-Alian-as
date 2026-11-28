import { CartItem, Product, RingCustomization } from '../types';
import { formatBRL } from './formatters';

export interface WhatsAppQuoteContext {
  customerName?: string;
  quoteId?: string;
  product?: Product;
  customization?: Partial<RingCustomization>;
  items?: CartItem[];
  quantity?: number;
  notes?: string;
  source: 'float' | 'product' | 'customizer' | 'bag' | 'admin_proposal';
}

export function normalizeWhatsAppNumber(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string | null {
  const digits = normalizeWhatsAppNumber(phoneNumber);
  if (!digits || digits.length < 10) return null;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildWhatsAppMessage(ctx: WhatsAppQuoteContext): string {
  if (ctx.source === 'float') {
    return [
      'Olá, equipe Rei das Alianças!',
      '',
      'Gostaria de conversar com um especialista sobre alianças de ouro.',
      'Aguardo orientações sobre modelos, medidas e condições.',
    ].join('\n');
  }

  if (ctx.source === 'product' && ctx.product) {
    const p = ctx.product;
    const c = ctx.customization;
    const gravacao = [c?.engravingOne, c?.engravingTwo, c?.engravingName, c?.engravingDate]
      .filter(Boolean)
      .join(' | ');
    return [
      'Olá, equipe Rei das Alianças!',
      '',
      'Gostaria de solicitar um orçamento.',
      '',
      `Nome: ${ctx.customerName || 'A informar'}`,
      `Referência do orçamento: ${ctx.quoteId || 'Consulta direta de produto'}`,
      `Produto: ${p.name}`,
      `Código: ${p.sku}`,
      `Material: ${c?.material || p.goldColor} (${p.goldType})`,
      `Modelo: ${c?.model || p.model}`,
      `Largura: ${c?.widthMm || p.widthMm} mm`,
      `Aro da primeira aliança: ${c?.sizeOne ? String(c.sizeOne) : 'A definir'}`,
      `Aro da segunda aliança: ${c?.sizeTwo ? String(c.sizeTwo) : 'A definir'}`,
      `Gravação: ${gravacao || 'Sem gravação informada'}`,
      `Quantidade: ${ctx.quantity || 1}`,
      `Observações: ${ctx.notes || 'Nenhuma observação adicional'}`,
      '',
      'Aguardo informações sobre valores e condições.',
    ].join('\n');
  }

  if (ctx.source === 'customizer' && ctx.customization) {
    const c = ctx.customization;
    const gravacao = [
      c.engravingOne ? `1ª: ${c.engravingOne}` : '',
      c.engravingTwo ? `2ª: ${c.engravingTwo}` : '',
      c.engravingName ? `Nome: ${c.engravingName}` : '',
      c.engravingDate ? `Data: ${c.engravingDate}` : '',
      c.engravingPhrase ? `Frase: ${c.engravingPhrase}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    return [
      'Olá, equipe Rei das Alianças!',
      '',
      'Gostaria de solicitar um orçamento.',
      '',
      `Nome: ${ctx.customerName || 'A informar'}`,
      `Referência do orçamento: ${ctx.quoteId || 'Configuração personalizada'}`,
      `Produto: Aliança Personalizada (${c.purchaseType === 'unit' ? 'Unidade' : 'Par'})`,
      'Código: PERS-SOB-MEDIDA',
      `Material: ${c.material || 'A definir'}`,
      `Modelo: ${c.model || 'A definir'}`,
      `Largura: ${c.widthMm ? `${c.widthMm} mm` : 'A definir'} (Espessura: ${c.thicknessMm ? `${c.thicknessMm} mm` : 'Padrão'})`,
      `Acabamento: ${c.finish || 'A definir'} | Pedras: ${c.stone || 'Sem pedras'}`,
      `Aro da primeira aliança: ${c.sizeOne ? String(c.sizeOne) : 'A definir'}`,
      `Aro da segunda aliança: ${c.purchaseType === 'unit' ? 'Não aplicável (unidade)' : c.sizeTwo ? String(c.sizeTwo) : 'A definir'}`,
      `Gravação: ${gravacao || 'Sem gravação'}`,
      `Quantidade: ${ctx.quantity || 1}`,
      `Observações: ${ctx.notes || 'Nenhuma observação adicional'}`,
      '',
      'Aguardo informações sobre valores e condições.',
    ].join('\n');
  }

  // Bag or Admin Proposal
  const items = ctx.items || [];
  const first = items[0];
  const itemsText =
    items.length <= 1 && first
      ? [
          `Produto: ${first.productName}`,
          `Código: ${first.sku}`,
          `Material: ${first.customization?.material || 'Conforme cadastro'}`,
          `Modelo: ${first.customization?.model || 'Conforme cadastro'}`,
          `Largura: ${first.customization?.widthMm ? `${first.customization.widthMm} mm` : 'Conforme cadastro'}`,
          `Aro da primeira aliança: ${first.customization?.sizeOne || 'A definir'}`,
          `Aro da segunda aliança: ${first.customization?.sizeTwo || 'A definir'}`,
          `Gravação: ${
            [first.customization?.engravingOne, first.customization?.engravingTwo]
              .filter(Boolean)
              .join(' / ') || 'Sem gravação'
          }`,
          `Quantidade: ${first.quantity}`,
        ].join('\n')
      : items
          .map((item, idx) => {
            const priceText =
              item.priceMode === 'on_request' || item.price === null
                ? 'Sob consulta'
                : formatBRL(item.price * item.quantity);
            return `${idx + 1}. ${item.productName} (${item.sku}) — Qtd: ${item.quantity} — ${priceText}${
              item.customization?.sizeOne ? ` | Aros: ${item.customization.sizeOne}${item.customization.sizeTwo ? ` e ${item.customization.sizeTwo}` : ''}` : ''
            }`;
          })
          .join('\n');

  return [
    'Olá, equipe Rei das Alianças!',
    '',
    'Gostaria de solicitar um orçamento.',
    '',
    `Nome: ${ctx.customerName || 'A informar'}`,
    `Referência do orçamento: ${ctx.quoteId || 'Sacola do site'}`,
    itemsText,
    `Observações: ${ctx.notes || 'Nenhuma observação adicional'}`,
    '',
    'Aguardo informações sobre valores e condições.',
  ].join('\n');
}
