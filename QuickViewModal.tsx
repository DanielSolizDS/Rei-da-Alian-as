import React from 'react';
import { ArrowRight, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../stores/useCartStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { useToastStore } from '../stores/useToastStore';
import { Product } from '../types';
import { formatBRL } from '../utils/formatters';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import { SafeImage } from './SafeImage';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addItem } = useCartStore();
  const { published } = useSiteConfigStore();
  const { addToast } = useToastStore();

  if (!product) return null;

  const primaryImage = product.images.find((i) => i.isPrimary) || product.images[0];
  const waMsg = buildWhatsAppMessage({ source: 'product', product });
  const waUrl = buildWhatsAppUrl(published.company.whatsappNumber, waMsg);
  const activePrice = product.promotionalPrice ?? product.price;
  const hasPrice = product.priceMode !== 'on_request' && activePrice !== null;

  const handleAdd = () => {
    addItem({
      id: `item-${product.id}-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      imageUrl: primaryImage?.url || '',
      quantity: 1,
      price: activePrice,
      priceMode: product.priceMode,
      priceUnit: product.priceUnit,
      customization: {
        material: product.goldColor,
        model: product.model,
        widthMm: product.widthMm,
        finish: product.finish,
      },
    });
    addToast({ type: 'success', title: 'Adicionado à sacola de orçamento' });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Visualização rápida de ${product.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#121216] text-[#F5F2EB] rounded-lg max-w-3xl w-full overflow-hidden shadow-2xl border border-white/12 grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aspect-[4/3] md:aspect-auto bg-[#19191F]">
          <SafeImage
            src={primaryImage?.url}
            mediaId={primaryImage?.mediaId}
            alt={primaryImage?.alt || product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-6 md:p-7 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <span className="text-[11px] font-mono-tabular uppercase tracking-widest text-[#C5A059]">
              {product.sku}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar visualização rápida"
              className="text-[#9D978C] hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#F5F2EB] mt-2">
            {product.name}
          </h3>
          <p className="text-sm text-[#9D978C] mt-2 leading-relaxed">
            {product.shortDescription}
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs border-y border-white/10 py-3.5">
            <div>
              <dt className="text-[#9D978C]">Material</dt>
              <dd className="font-medium text-[#F5F2EB]">{product.goldType} · {product.goldColor}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Modelo / Perfil</dt>
              <dd className="font-medium text-[#F5F2EB]">{product.model} · {product.internalProfile}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Dimensões &amp; Peso</dt>
              <dd className="font-medium text-[#F5F2EB] tabular-nums">
                {product.widthMm}mm × {product.thicknessMm}mm · {product.estimatedWeightGrams}g
              </dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Acabamento</dt>
              <dd className="font-medium text-[#F5F2EB]">{product.finish}</dd>
            </div>
          </dl>

          <div className="mt-4">
            <span className="text-[11px] uppercase tracking-wider text-[#9D978C] block">
              Valor de Referência ({product.priceUnit === 'pair' ? 'Par' : 'Unidade'})
            </span>
            <span className="text-2xl font-semibold text-[#C5A059] tabular-nums">
              {!hasPrice
                ? 'Sob consulta'
                : `${product.priceMode === 'starting_at' ? 'A partir de ' : ''}${formatBRL(activePrice)}`}
            </span>
            {hasPrice && activePrice !== null && (
              <span className="block text-xs text-[#9D978C] mt-0.5 tabular-nums">
                ou até 10x de {formatBRL(activePrice / 10)} sem juros
              </span>
            )}
          </div>

          <div className="mt-auto pt-5 flex flex-col gap-2.5">
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold rounded hover:bg-[#E5D5BC] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Comprar / Consultar no WhatsApp
              </a>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 border border-white/15 bg-white/[0.04] text-xs font-medium text-[#F5F2EB] rounded hover:border-[#C5A059]"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#C5A059]" />
                Adicionar à sacola
              </button>
              <Link
                to={`/produto/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 border border-white/15 text-xs font-medium text-[#F5F2EB] rounded hover:border-[#C5A059]"
              >
                Ver detalhes
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
