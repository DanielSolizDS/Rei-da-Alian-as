import React, { useRef, useState } from 'react';
import { Eye, Heart, MessageCircle, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMotionConfig } from '../hooks/useMotionConfig';
import { useCartStore } from '../stores/useCartStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { useToastStore } from '../stores/useToastStore';
import { Product } from '../types';
import { formatBRL } from '../utils/formatters';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { favorites, toggleFavorite, addItem } = useCartStore();
  const { published } = useSiteConfigStore();
  const { addToast } = useToastStore();
  const motion = useMotionConfig();

  const cardRef = useRef<HTMLElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50, active: false });

  const isFav = favorites.includes(product.id);
  const primaryImage = product.images.find((i) => i.isPrimary) || product.images[0];
  const secondaryImage = product.images.find((i) => i.id !== primaryImage?.id);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!motion.enableCard3D || e.pointerType === 'touch' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const maxTilt = 6 * motion.intensityFactor;
    setTilt({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      sx: px * 100,
      sy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    if (tilt.active) {
      setTilt({ rx: 0, ry: 0, sx: 50, sy: 50, active: false });
    }
  };

  const handleAddToBag = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: `item-${product.id}-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      imageUrl: primaryImage?.url || '',
      quantity: 1,
      price: product.promotionalPrice ?? product.price,
      priceMode: product.priceMode,
      priceUnit: product.priceUnit,
      customization: {
        material: product.goldColor,
        model: product.model,
        widthMm: product.widthMm,
        finish: product.finish,
      },
    });
    addToast({
      type: 'success',
      title: 'Adicionado à sacola de orçamento',
      description: product.name,
    });
  };

  const handleToggleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product.id);
  };

  const activePrice = product.promotionalPrice ?? product.price;
  const hasPrice = product.priceMode !== 'on_request' && activePrice !== null;
  const hasDiscount =
    product.promotionalPrice !== null &&
    product.price !== null &&
    product.promotionalPrice < product.price;

  const waUrl = buildWhatsAppUrl(
    published.company.whatsappNumber,
    buildWhatsAppMessage({ source: 'product', product })
  );

  const transformStyle =
    motion.enableCard3D && tilt.active
      ? `perspective(920px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-4px)`
      : undefined;

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: transformStyle,
        transition: tilt.active
          ? 'transform 90ms linear, border-color 250ms ease, box-shadow 250ms ease'
          : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), border-color 250ms ease, box-shadow 250ms ease',
        willChange: motion.enableCard3D ? 'transform' : undefined,
      }}
      className="group relative flex flex-col bg-[#121216] border border-white/10 rounded-md overflow-hidden hover:border-[#D4AF37]/65 hover:shadow-[0_24px_55px_rgba(0,0,0,0.62)]"
    >
      {/* Dynamic Metallic Specular Pointer Sheen */}
      {motion.enableCard3D && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${tilt.sx}% ${tilt.sy}%, rgba(212, 175, 55, 0.14), transparent 55%)`,
          }}
        />
      )}

      <Link
        to={`/produto/${product.slug}`}
        className="relative aspect-[16/10] sm:aspect-[4/3] overflow-hidden bg-[#19191F] block"
      >
        <SafeImage
          src={primaryImage?.url}
          mediaId={primaryImage?.mediaId}
          alt={primaryImage?.alt || product.name}
          fallbackTitle={product.name}
          className={`w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-108 ${
            secondaryImage ? 'group-hover:opacity-0' : ''
          }`}
        />
        {secondaryImage && (
          <SafeImage
            src={secondaryImage.url}
            mediaId={secondaryImage.mediaId}
            alt={secondaryImage.alt || product.name}
            fallbackTitle={product.name}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 scale-105 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-100"
          />
        )}
        <div className="product-img-gradient absolute inset-0 bg-gradient-to-t from-[#121216]/85 via-transparent to-black/20 pointer-events-none" />

        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
          <span className="keep-dark-chip px-2 py-0.5 rounded bg-black/75 border border-white/15 text-[10px] font-mono-tabular uppercase tracking-wider text-[#E8D5B5]">
            {product.sku}
          </span>
          {product.isNew && (
            <span className="px-2 py-0.5 rounded bg-[#D4AF37] text-[#080808] text-[10px] font-semibold uppercase tracking-wider">
              Lançamento
            </span>
          )}
        </div>

        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
          <button
            type="button"
            onClick={handleToggleFav}
            aria-label={isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
            className={`p-1.5 sm:p-2 rounded-full border transition-colors ${
              isFav
                ? 'bg-[#D4AF37] border-[#D4AF37] text-[#080808]'
                : 'keep-dark-chip bg-black/65 border-white/15 text-[#F8F5EF] hover:border-[#D4AF37]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label="Visualização rápida"
              className="keep-dark-chip p-1.5 sm:p-2 rounded-full bg-black/65 border border-white/15 text-[#F8F5EF] hover:border-[#D4AF37] transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </Link>

      <div className="p-4 sm:p-5 flex-1 flex flex-col relative z-10">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#9D978C]">
          <span className="font-engraved uppercase tracking-[0.12em] text-[#D4AF37] font-medium truncate">
            {product.goldColor}
          </span>
          <span className="font-mono-tabular shrink-0">
            {product.widthMm}mm · {product.estimatedWeightGrams}g
          </span>
        </div>

        <Link to={`/produto/${product.slug}`} className="mt-1.5 block">
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F8F5EF] leading-snug group-hover:text-[#D4AF37] transition-colors line-clamp-2 min-h-[3.2rem] sm:min-h-[3.5rem]">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 text-xs text-[#9D978C] line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        <div className="mt-3 pt-2.5 border-t border-white/8 flex items-center justify-between gap-2 text-[11px] text-[#9D978C]">
          <span className="truncate">{product.goldType}</span>
          <span className="truncate">{product.finish}</span>
          <span className="truncate">{product.hasStones ? product.stoneType : product.internalProfile}</span>
        </div>

        <div className="mt-auto pt-3.5 border-t border-white/10">
          <div className="flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              {hasDiscount && (
                <span className="block text-[11px] text-[#9D978C] line-through tabular-nums">
                  {formatBRL(product.price)}
                </span>
              )}
              <p className="text-base sm:text-lg font-semibold text-[#F8F5EF] tabular-nums">
                {!hasPrice ? (
                  'Sob consulta'
                ) : (
                  <>
                    {product.priceMode === 'starting_at' && (
                      <span className="text-[11px] font-normal text-[#9D978C] mr-1">
                        A partir de
                      </span>
                    )}
                    <span className="text-[#D4AF37]">{formatBRL(activePrice)}</span>
                    <span className="text-[11px] font-normal text-[#9D978C]">
                      {product.priceUnit === 'pair' ? ' / par' : ' / unid.'}
                    </span>
                  </>
                )}
              </p>
              {hasPrice && activePrice !== null && (
                <p className="text-[11px] text-[#9D978C] tabular-nums mt-0.5">
                  ou 10x de {formatBRL(activePrice / 10)} s/ juros
                </p>
              )}
            </div>
            <span className="text-[10px] uppercase tracking-wider text-[#E8D5B5]/70 shrink-0">
              {product.availability === 'in_stock'
                ? 'Pronta entrega'
                : `Sob medida · ${product.productionDays}d`}
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleAddToBag}
              className="h-9 sm:h-10 inline-flex items-center justify-center gap-1.5 px-3 text-xs font-medium bg-white/[0.06] border border-white/12 text-[#F8F5EF] rounded hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              Sacola
            </button>
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="h-9 sm:h-10 inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold bg-[#D4AF37] text-[#080808] rounded hover:bg-[#E8D5B5] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                WhatsApp
              </a>
            ) : (
              <Link
                to={`/produto/${product.slug}`}
                className="h-9 sm:h-10 inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold bg-[#D4AF37] text-[#080808] rounded hover:bg-[#E8D5B5] transition-colors whitespace-nowrap"
              >
                Ver modelo
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
