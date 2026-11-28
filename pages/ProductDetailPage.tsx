import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  Heart,
  MessageCircle,
  Rotate3D,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  ZoomIn,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { Ring360Viewer } from '../components/three/Ring360Viewer';
import { OFFICIAL_PHONE_DISPLAY } from '../config/seedData';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useCartStore } from '../stores/useCartStore';
import { useCatalogStore } from '../stores/useCatalogStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { useToastStore } from '../stores/useToastStore';
import { formatBRL } from '../utils/formatters';
import { sanitizeExternalUrl } from '../utils/validation';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products, categories, collections } = useCatalogStore();
  const { published } = useSiteConfigStore();
  const { favorites, toggleFavorite, addItem } = useCartStore();
  const { addToast } = useToastStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'photo' | '360'>('photo');
  const [zoomActive, setZoomActive] = useState(false);
  const [sizeOne, setSizeOne] = useState<number>(product?.availableSizes[4] || 16);
  const [sizeTwo, setSizeTwo] = useState<number>(product?.availableSizes[8] || 20);
  const [engravingOne, setEngravingOne] = useState('');
  const [engravingTwo, setEngravingTwo] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedImageIdx(0);
    setViewMode('photo');
    setZoomActive(false);
    setSizeOne(product.availableSizes[4] ?? product.availableSizes[0] ?? 16);
    setSizeTwo(product.availableSizes[8] ?? product.availableSizes[product.availableSizes.length - 1] ?? 20);
  }, [product?.id]);

  const productJsonLd = useMemo(() => {
    if (!product || product.isDemo) return null;
    const base: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: product.sku,
      description: product.shortDescription,
      material: product.goldType,
    };
    if (product.priceMode !== 'on_request' && product.price !== null) {
      base.offers = {
        '@type': 'Offer',
        priceCurrency: 'BRL',
        price: product.promotionalPrice ?? product.price,
        availability:
          product.availability === 'unavailable'
            ? 'https://schema.org/OutOfStock'
            : 'https://schema.org/InStock',
      };
    }
    return base;
  }, [product]);

  useDocumentMeta({
    title: product ? product.seo.title || `${product.name} | ${published.brandName}` : `Produto | ${published.brandName}`,
    description: product?.seo.description || product?.shortDescription || '',
    jsonLd: productJsonLd,
  });

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#F5F2EB]">
          Modelo não encontrado
        </h1>
        <p className="text-sm text-[#9D978C] mt-2">
          O produto procurado pode ter sido arquivado ou alterado.
        </p>
        <Link
          to="/catalogo"
          className="inline-block mt-6 px-6 py-3 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold uppercase tracking-[0.14em] rounded hover:bg-[#E5D5BC]"
        >
          Voltar ao catálogo
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const collection = collections.find((c) => c.id === product.collectionId);
  const isFav = favorites.includes(product.id);
  const currentMedia = product.images[selectedImageIdx] || product.images[0];
  const videoHref = sanitizeExternalUrl(product.videoUrl);

  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.status === 'active' &&
        (p.categoryId === product.categoryId || p.collectionId === product.collectionId)
    )
    .slice(0, 3);

  const waMessage = buildWhatsAppMessage({
    source: 'product',
    product,
    customization: {
      sizeOne,
      sizeTwo: product.priceUnit === 'pair' ? sizeTwo : undefined,
      engravingOne,
      engravingTwo,
    },
  });
  const waUrl = buildWhatsAppUrl(published.company.whatsappNumber, waMessage);

  const handleAddToBag = () => {
    addItem({
      id: `item-${product.id}-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      imageUrl: currentMedia?.url || '',
      quantity: 1,
      price: product.promotionalPrice ?? product.price,
      priceMode: product.priceMode,
      priceUnit: product.priceUnit,
      customization: {
        material: product.goldColor,
        model: product.model,
        widthMm: product.widthMm,
        thicknessMm: product.thicknessMm,
        finish: product.finish,
        sizeOne,
        sizeTwo: product.priceUnit === 'pair' ? sizeTwo : undefined,
        engravingOne: engravingOne.trim() || undefined,
        engravingTwo: engravingTwo.trim() || undefined,
      },
    });
    addToast({
      type: 'success',
      title: 'Modelo adicionado à sacola de orçamento',
    });
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
      addToast({ type: 'info', title: 'Link copiado para a área de transferência' });
    } catch {
      addToast({ type: 'error', title: 'Não foi possível copiar o link automaticamente' });
    }
  };

  const priceBlock = () => {
    if (product.priceMode === 'on_request' || product.price === null) {
      return (
        <div>
          <span className="text-xl font-display font-semibold text-[#E5D5BC]">Sob consulta</span>
          <p className="text-xs text-[#9D978C] mt-0.5">
            Valor calculado conforme aros e cotação vigente ao confirmar pelo WhatsApp {OFFICIAL_PHONE_DISPLAY}.
          </p>
        </div>
      );
    }
    const activePrice = product.promotionalPrice ?? product.price;
    const installment = activePrice / 10;
    const unitLabel = product.priceUnit === 'pair' ? 'Valor referente ao par em Ouro 18K 750' : 'Valor unitário em Ouro 18K 750';
    const prefix = product.priceMode === 'starting_at' ? 'A partir de ' : '';
    return (
      <div>
        {product.promotionalPrice !== null && product.promotionalPrice < product.price ? (
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-[#E5D5BC] tabular-nums">
              {prefix}{formatBRL(product.promotionalPrice)}
            </span>
            <span className="text-sm text-[#9D978C] line-through tabular-nums">
              {formatBRL(product.price)}
            </span>
          </div>
        ) : (
          <span className="text-3xl font-semibold text-[#E5D5BC] tabular-nums">
            {prefix}{formatBRL(product.price)}
          </span>
        )}
        <p className="text-xs text-[#C5A059] mt-1 tabular-nums">
          ou em até 10x de {formatBRL(installment)} sem juros
        </p>
        <p className="text-[11px] text-[#9D978C] mt-1">{unitLabel}</p>
      </div>
    );
  };

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="mb-5 sm:mb-6 flex items-center gap-2 text-xs text-[#9D978C] min-w-0">
        <Link to="/catalogo" className="inline-flex items-center gap-1 hover:text-[#E5D5BC] transition-colors shrink-0">
          <ChevronLeft className="w-3.5 h-3.5" />
          Catálogo
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link to={`/catalogo?categoria=${category.slug}`} className="hover:text-[#E5D5BC] transition-colors truncate">
              {category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#F5F2EB] truncate">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Left: Sticky Gallery + Interactive 360° 3D Mode */}
        <div className="lg:col-span-7 min-w-0 space-y-4 lg:sticky lg:top-28">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex p-1 rounded-md bg-[#121216] border border-white/10">
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                  viewMode === 'photo'
                    ? 'bg-[#D4AF37] text-[#080808] font-semibold'
                    : 'text-[#9D978C] hover:text-[#F8F5EF]'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                Fotografias
              </button>
              <button
                type="button"
                onClick={() => setViewMode('360')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                  viewMode === '360'
                    ? 'bg-[#D4AF37] text-[#080808] font-semibold'
                    : 'text-[#9D978C] hover:text-[#F8F5EF]'
                }`}
              >
                <Rotate3D className="w-3.5 h-3.5" />
                Visão 360° 3D
              </button>
            </div>
            <span className="text-[11px] text-[#9D978C] hidden sm:inline">
              {viewMode === '360' ? 'Inspeção interativa em liga ' + product.goldColor : 'Clique na imagem para ampliar'}
            </span>
          </div>

          {viewMode === '360' ? (
            <div className="relative aspect-[16/10] sm:aspect-[4/3] bg-[#080808] rounded-lg overflow-hidden border border-[#D4AF37]/30">
              <Ring360Viewer
                goldColor={product.goldColor}
                widthMm={product.widthMm}
                hasStones={product.hasStones}
                productName={product.name}
              />
            </div>
          ) : (
            <div
              onClick={() => setZoomActive((z) => !z)}
              className="relative aspect-[16/10] sm:aspect-[4/3] bg-[#121216] rounded-lg overflow-hidden border border-white/10 cursor-zoom-in group"
            >
              <SafeImage
                src={currentMedia?.url}
                mediaId={currentMedia?.mediaId}
                alt={currentMedia?.alt || product.name}
                fallbackTitle={product.name}
                loading="eager"
                className={`w-full h-full object-cover object-center transition-transform duration-500 ${
                  zoomActive ? 'scale-150 cursor-zoom-out' : 'group-hover:scale-105'
                }`}
              />
              <span className="keep-dark-chip absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#080808]/80 border border-white/15 text-[#F8F5EF] text-[11px] rounded">
                <ZoomIn className="w-3.5 h-3.5 text-[#D4AF37]" />
                {zoomActive ? 'Reduzir zoom' : 'Clique para ampliar'}
              </span>
            </div>
          )}

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-20 h-20 rounded-md overflow-hidden border-2 shrink-0 bg-[#121216] transition-all ${
                    selectedImageIdx === idx
                      ? 'border-[#C5A059] opacity-100'
                      : 'border-white/10 opacity-60 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img.url}
                    mediaId={img.mediaId}
                    alt={img.alt}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {videoHref && (
            <div className="bg-[#121216] border border-white/10 rounded-lg p-4">
              <p className="text-xs font-medium text-[#F5F2EB] mb-2">Vídeo demonstrativo</p>
              <video src={videoHref} controls className="w-full rounded max-h-72 bg-black" />
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase & Specification Module */}
        <div className="lg:col-span-5 bg-[#121216] p-6 sm:p-8 rounded-lg border border-white/10 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[#9D978C]">
              <span className="font-mono-tabular uppercase tracking-wider">REF: {product.sku}</span>
              <span className="text-[#C5A059] font-medium">
                {collection?.name || product.goldColor}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F2EB] mt-2 leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-[#9D978C] mt-3 leading-relaxed">{product.fullDescription}</p>
          </div>

          <div className="py-4 border-y border-white/10">{priceBlock()}</div>

          {/* Technical Specifications */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
            <div>
              <dt className="text-[#9D978C]">Liga / Teor</dt>
              <dd className="font-medium text-[#F5F2EB] mt-0.5">{product.goldType}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Cor do Ouro</dt>
              <dd className="font-medium text-[#F5F2EB] mt-0.5">{product.goldColor}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Peso Estimado</dt>
              <dd className="font-medium text-[#F5F2EB] mt-0.5 tabular-nums">
                {product.estimatedWeightGrams} g
              </dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Largura × Espessura</dt>
              <dd className="font-medium text-[#F5F2EB] mt-0.5 tabular-nums">
                {product.widthMm} mm × {product.thicknessMm} mm
              </dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Acabamento</dt>
              <dd className="font-medium text-[#F5F2EB] mt-0.5">{product.finish}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Perfil Interno</dt>
              <dd className="font-medium text-[#F5F2EB] mt-0.5">{product.internalProfile}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Pedras</dt>
              <dd className="font-medium text-[#F5F2EB] mt-0.5">{product.stoneType}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Prazo Estimado</dt>
              <dd className="font-medium text-[#F5F2EB] mt-0.5">
                {product.availability === 'in_stock'
                  ? 'Pronta entrega'
                  : `${product.productionDays} dias úteis`}
              </dd>
            </div>
          </dl>

          {/* Inline Personalization */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E5D5BC]">
                Personalização do Orçamento
              </span>
              <Link to="/guia-de-medidas" className="text-[11px] text-[#C5A059] underline hover:text-[#E5D5BC]">
                Descobrir aro
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#9D978C] mb-1">Aro 1ª Aliança</label>
                <select
                  value={sizeOne}
                  onChange={(e) => setSizeOne(Number(e.target.value))}
                  className="w-full border border-white/15 rounded px-2.5 py-2 bg-[#19191F] text-[#F5F2EB] focus:border-[#C5A059] focus:outline-none"
                >
                  {product.availableSizes.map((s) => (
                    <option key={s} value={s}>Aro {s}</option>
                  ))}
                </select>
              </div>
              {product.priceUnit === 'pair' && (
                <div>
                  <label className="block text-[#9D978C] mb-1">Aro 2ª Aliança</label>
                  <select
                    value={sizeTwo}
                    onChange={(e) => setSizeTwo(Number(e.target.value))}
                    className="w-full border border-white/15 rounded px-2.5 py-2 bg-[#19191F] text-[#F5F2EB] focus:border-[#C5A059] focus:outline-none"
                  >
                    {product.availableSizes.map((s) => (
                      <option key={s} value={s}>Aro {s}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#9D978C] mb-1">Gravação 1ª (opcional)</label>
                <input
                  type="text"
                  maxLength={30}
                  value={engravingOne}
                  onChange={(e) => setEngravingOne(e.target.value)}
                  placeholder="Ex: Nome + Data"
                  className="w-full border border-white/15 rounded px-2.5 py-2 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 focus:border-[#C5A059] focus:outline-none"
                />
              </div>
              {product.priceUnit === 'pair' && (
                <div>
                  <label className="block text-[#9D978C] mb-1">Gravação 2ª (opcional)</label>
                  <input
                    type="text"
                    maxLength={30}
                    value={engravingTwo}
                    onChange={(e) => setEngravingTwo(e.target.value)}
                    placeholder="Ex: Nome + Data"
                    className="w-full border border-white/15 rounded px-2.5 py-2 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 focus:border-[#C5A059] focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5 pt-2">
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold uppercase tracking-[0.14em] rounded hover:bg-[#E5D5BC] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Falar no WhatsApp ({OFFICIAL_PHONE_DISPLAY})
              </a>
            ) : (
              <Link
                to="/atendimento"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold uppercase tracking-[0.14em] rounded hover:bg-[#E5D5BC] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Falar com especialista
              </Link>
            )}

            <button
              type="button"
              onClick={handleAddToBag}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#19191F] border border-white/15 text-[#F5F2EB] text-xs font-semibold uppercase tracking-[0.12em] rounded hover:border-[#C5A059]/60 transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-[#C5A059]" />
              Adicionar à sacola de orçamento
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  handleAddToBag();
                  navigate('/orcamento');
                }}
                className="py-2.5 px-3 border border-white/15 text-[#E5D5BC] text-xs font-medium rounded hover:bg-white/5 transition-colors"
              >
                Solicitar orçamento
              </button>
              <Link
                to={`/personalizar?base=${encodeURIComponent(product.slug)}`}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 border border-white/15 text-[#E5D5BC] text-xs font-medium rounded hover:bg-white/5 transition-colors"
              >
                <Sliders className="w-3.5 h-3.5 text-[#C5A059]" />
                Personalizar
              </Link>
            </div>

            <div className="p-3 rounded bg-[#19191F] border border-white/10 flex items-center gap-2 text-[11px] text-[#9D978C]">
              <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0" />
              <span>Acompanha certificado permanente de teor Ouro 18K 750 e gravação interna cortesia.</span>
            </div>

            <div className="flex items-center justify-between pt-2 text-xs text-[#9D978C]">
              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                className="inline-flex items-center gap-1.5 hover:text-[#E5D5BC] transition-colors"
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-[#C5A059] text-[#C5A059]' : ''}`} />
                {isFav ? 'Salvo nos favoritos' : 'Salvar nos favoritos'}
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 hover:text-[#E5D5BC] transition-colors"
              >
                {copiedLink ? <Check className="w-4 h-4 text-[#C5A059]" /> : <Share2 className="w-4 h-4" />}
                {copiedLink ? 'Link copiado' : 'Compartilhar link'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-white/10">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C5A059]">Curadoria Sugerida</p>
          <h2 className="font-display text-3xl font-semibold text-[#F5F2EB] mt-1 mb-7">
            Modelos Relacionados
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
