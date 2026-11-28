import React from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../stores/useCartStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { formatBRL } from '../utils/formatters';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import { SafeImage } from './SafeImage';

export const QuoteBagDrawer: React.FC = () => {
  const { items, isBagOpen, setBagOpen, updateQuantity, removeItem } = useCartStore();
  const { published } = useSiteConfigStore();

  if (!isBagOpen) return null;

  const pricedItems = items.filter((i) => i.priceMode !== 'on_request' && i.price !== null);
  const onRequestCount = items.filter((i) => i.priceMode === 'on_request' || i.price === null).length;
  const knownSubtotal = pricedItems.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);

  const directWaUrl = buildWhatsAppUrl(
    published.company.whatsappNumber,
    buildWhatsAppMessage({
      source: 'bag',
      items,
    })
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sacola de orçamento"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm no-print"
      onClick={() => setBagOpen(false)}
    >
      <div
        className="w-full max-w-md bg-[#121216] text-[#F5F2EB] h-full flex flex-col shadow-2xl border-l border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C5A059]" />
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Sacola de Orçamento
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setBagOpen(false)}
            aria-label="Fechar sacola"
            className="p-1.5 text-[#9D978C] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 text-[#C5A059] mx-auto mb-3 opacity-80" />
              <p className="font-display text-xl text-[#F5F2EB]">Sua sacola está vazia</p>
              <p className="text-xs text-[#9D978C] mt-1.5 max-w-xs mx-auto leading-relaxed">
                Explore nossa curadoria em ouro 18K com valores ou monte sua aliança sob medida.
              </p>
              <div className="mt-6 flex flex-col gap-2 max-w-xs mx-auto">
                <Link
                  to="/catalogo"
                  onClick={() => setBagOpen(false)}
                  className="py-2.5 px-4 text-xs font-semibold bg-[#C5A059] text-[#0B0B0D] rounded hover:bg-[#E5D5BC]"
                >
                  Explorar catálogo
                </Link>
                <Link
                  to="/personalizar"
                  onClick={() => setBagOpen(false)}
                  className="py-2.5 px-4 text-xs font-medium border border-white/15 rounded text-[#F5F2EB] hover:border-[#C5A059]"
                >
                  Personalizar aliança
                </Link>
              </div>
            </div>
          ) : (
            items.map((item) => {
              const specs = [
                item.customization?.material,
                item.customization?.model,
                item.customization?.widthMm ? `${item.customization.widthMm}mm` : null,
                item.customization?.sizeOne ? `Aro 1: ${item.customization.sizeOne}` : null,
                item.customization?.sizeTwo ? `Aro 2: ${item.customization.sizeTwo}` : null,
              ]
                .filter(Boolean)
                .join(' · ');

              return (
                <div
                  key={item.id}
                  className="flex gap-3.5 pb-4 border-b border-white/10 last:border-b-0"
                >
                  <div className="w-20 h-20 rounded bg-[#19191F] overflow-hidden shrink-0">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.productName}
                      fallbackTitle={item.productName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-medium text-[#F5F2EB] leading-snug line-clamp-2">
                        {item.productName}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remover ${item.productName}`}
                        className="text-[#9D978C] hover:text-red-400 p-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] font-mono-tabular text-[#9D978C] mt-0.5">{item.sku}</p>
                    {specs && <p className="text-[11px] text-[#9D978C] mt-1">{specs}</p>}
                    {(item.customization?.engravingOne || item.customization?.engravingTwo) && (
                      <p className="text-[11px] text-[#C5A059] mt-0.5">
                        Gravação:{' '}
                        {[item.customization.engravingOne, item.customization.engravingTwo]
                          .filter(Boolean)
                          .join(' / ')}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-white/15 rounded">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Diminuir quantidade"
                          className="p-1.5 text-[#F5F2EB] hover:bg-white/10"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Aumentar quantidade"
                          className="p-1.5 text-[#F5F2EB] hover:bg-white/10"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-xs font-semibold text-[#C5A059] tabular-nums">
                        {item.priceMode === 'on_request' || item.price === null
                          ? 'Sob consulta'
                          : formatBRL(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-white/10 bg-[#0B0B0D] space-y-3">
            {pricedItems.length > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#9D978C]">Total estimado</span>
                <span className="font-semibold text-[#C5A059] tabular-nums text-base">
                  {formatBRL(knownSubtotal)}
                </span>
              </div>
            )}
            {onRequestCount > 0 && (
              <p className="text-xs text-[#9D978C]">
                {onRequestCount} {onRequestCount === 1 ? 'item aguarda' : 'itens aguardam'} cotação
                personalizada sob consulta.
              </p>
            )}
            {directWaUrl && (
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#E5D5BC] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar direto no WhatsApp
              </a>
            )}
            <Link
              to="/orcamento"
              onClick={() => setBagOpen(false)}
              className="w-full block text-center py-2.5 px-4 border border-white/15 text-[#F5F2EB] text-xs font-medium uppercase tracking-wider rounded hover:border-[#C5A059] transition-colors"
            >
              Finalizar Cadastro de Orçamento
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
