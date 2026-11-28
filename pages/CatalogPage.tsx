import React, { useMemo, useState } from 'react';
import {
  Filter,
  LayoutGrid,
  List,
  MessageCircle,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { SafeImage } from '../components/SafeImage';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useCartStore } from '../stores/useCartStore';
import { useCatalogStore } from '../stores/useCatalogStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { useToastStore } from '../stores/useToastStore';
import { Product } from '../types';
import { formatBRL } from '../utils/formatters';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export const CatalogPage: React.FC = () => {
  const { products, categories, collections } = useCatalogStore();
  const { published } = useSiteConfigStore();
  const { addItem } = useCartStore();
  const { addToast } = useToastStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'compare'>('grid');
  const [priceTier, setPriceTier] = useState<'all' | 'up_3500' | '3500_4800' | 'above_4800'>('all');

  const searchQuery = searchParams.get('busca') || '';
  const selectedCategorySlug = searchParams.get('categoria') || '';
  const selectedCollectionSlug = searchParams.get('colecao') || '';
  const selectedGoldColor = searchParams.get('cor') || '';
  const selectedGoldType = searchParams.get('ouro') || '';
  const selectedModel = searchParams.get('modelo') || '';
  const selectedFinish = searchParams.get('acabamento') || '';
  const selectedWidth = searchParams.get('largura') || '';
  const selectedThickness = searchParams.get('espessura') || '';
  const selectedStones = searchParams.get('pedras') || '';
  const selectedAvailability = searchParams.get('disponibilidade') || '';
  const selectedFeaturedOnly = searchParams.get('destaques') === 'true';
  const maxPriceFilter = searchParams.get('precoMax') || '';
  const sortBy = searchParams.get('ordem') || 'featured';

  useDocumentMeta({
    title: `Catálogo de Alianças com Valores | ${published.brandName}`,
    description:
      'Catálogo completo de alianças em Ouro 18K 750 com valores transparentes, filtros técnicos e atendimento direto no WhatsApp.',
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setPriceTier('all');
    setSearchParams(new URLSearchParams());
  };

  const activeProducts = useMemo(() => products.filter((p) => p.status === 'active'), [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const catMatch = categories.find((c) => c.slug === selectedCategorySlug);
    const colMatch = collections.find((c) => c.slug === selectedCollectionSlug);

    const list = activeProducts.filter((p) => {
      const effectivePrice = p.promotionalPrice ?? p.price;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.shortDescription} ${p.fullDescription} ${p.goldColor} ${p.finish}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (catMatch && p.categoryId !== catMatch.id) return false;
      if (colMatch && p.collectionId !== colMatch.id) return false;
      if (selectedGoldColor && p.goldColor !== selectedGoldColor) return false;
      if (selectedGoldType && p.goldType !== selectedGoldType) return false;
      if (selectedModel && p.model !== selectedModel) return false;
      if (selectedFinish && p.finish !== selectedFinish) return false;
      if (selectedWidth && String(p.widthMm) !== selectedWidth) return false;
      if (selectedThickness && String(p.thicknessMm) !== selectedThickness) return false;
      if (selectedStones === 'com' && !p.hasStones) return false;
      if (selectedStones === 'sem' && p.hasStones) return false;
      if (selectedAvailability && p.availability !== selectedAvailability) return false;
      if (selectedFeaturedOnly && !p.isFeatured) return false;

      if (priceTier === 'up_3500' && (effectivePrice === null || effectivePrice > 3500)) {
        return false;
      }
      if (
        priceTier === '3500_4800' &&
        (effectivePrice === null || effectivePrice < 3500 || effectivePrice > 4800)
      ) {
        return false;
      }
      if (priceTier === 'above_4800' && (effectivePrice === null || effectivePrice <= 4800)) {
        return false;
      }

      if (maxPriceFilter) {
        const limit = Number.parseFloat(maxPriceFilter);
        if (!Number.isNaN(limit) && (effectivePrice === null || effectivePrice > limit)) {
          return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const pa = a.promotionalPrice ?? a.price ?? Number.MAX_SAFE_INTEGER;
      const pb = b.promotionalPrice ?? b.price ?? Number.MAX_SAFE_INTEGER;
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'pt-BR');
      if (sortBy === 'recent') return b.createdAt.localeCompare(a.createdAt);
      if (sortBy === 'price_asc') return pa - pb;
      if (sortBy === 'price_desc') return (b.promotionalPrice ?? b.price ?? -1) - (a.promotionalPrice ?? a.price ?? -1);
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [
    activeProducts,
    categories,
    collections,
    searchQuery,
    selectedCategorySlug,
    selectedCollectionSlug,
    selectedGoldColor,
    selectedGoldType,
    selectedModel,
    selectedFinish,
    selectedWidth,
    selectedThickness,
    selectedStones,
    selectedAvailability,
    selectedFeaturedOnly,
    priceTier,
    maxPriceFilter,
    sortBy,
  ]);

  const uniqueWidths = useMemo(
    () => Array.from(new Set(activeProducts.map((p) => p.widthMm))).sort((a, b) => a - b),
    [activeProducts]
  );
  const uniqueThicknesses = useMemo(
    () => Array.from(new Set(activeProducts.map((p) => p.thicknessMm))).sort((a, b) => a - b),
    [activeProducts]
  );

  const hasActiveFilters =
    priceTier !== 'all' || Array.from(searchParams.keys()).some((k) => k !== 'ordem');

  const conciergeWaUrl = buildWhatsAppUrl(
    published.company.whatsappNumber,
    buildWhatsAppMessage({ source: 'float' })
  );

  const selectClass =
    'w-full border border-white/15 rounded px-2.5 py-2 bg-[#19191F] text-[#F5F2EB] focus:outline-none focus:border-[#C5A059]';

  const filterPanelContent = (
    <div className="space-y-5 text-xs text-[#F5F2EB]">
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <span className="font-semibold uppercase tracking-wider text-[#C5A059]">
          Filtros Técnicos
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[#E5D5BC] hover:text-[#C5A059] underline font-medium"
          >
            Limpar tudo
          </button>
        )}
      </div>

      <div>
        <label className="block font-medium text-[#E5D5BC] mb-1.5">Categoria</label>
        <select
          value={selectedCategorySlug}
          onChange={(e) => updateParam('categoria', e.target.value)}
          className={selectClass}
        >
          <option value="">Todas as categorias</option>
          {categories
            .filter((c) => c.visible)
            .map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
        </select>
      </div>

      <div>
        <label className="block font-medium text-[#E5D5BC] mb-1.5">Coleção</label>
        <select
          value={selectedCollectionSlug}
          onChange={(e) => updateParam('colecao', e.target.value)}
          className={selectClass}
        >
          <option value="">Todas as coleções</option>
          {collections
            .filter((c) => c.visible)
            .map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
        </select>
      </div>

      <div>
        <label className="block font-medium text-[#E5D5BC] mb-1.5">Cor do Ouro</label>
        <select
          value={selectedGoldColor}
          onChange={(e) => updateParam('cor', e.target.value)}
          className={selectClass}
        >
          <option value="">Todas</option>
          <option value="Ouro Amarelo">Ouro Amarelo</option>
          <option value="Ouro Branco">Ouro Branco</option>
          <option value="Ouro Rosé">Ouro Rosé</option>
          <option value="Bicolor">Bicolor</option>
          <option value="Tricolor">Tricolor</option>
        </select>
      </div>

      <div>
        <label className="block font-medium text-[#E5D5BC] mb-1.5">Modelo</label>
        <select
          value={selectedModel}
          onChange={(e) => updateParam('modelo', e.target.value)}
          className={selectClass}
        >
          <option value="">Todos</option>
          <option value="Tradicional">Tradicional</option>
          <option value="Reta">Reta</option>
          <option value="Anatômica">Anatômica</option>
          <option value="Abaulada">Abaulada</option>
          <option value="Trabalhada">Trabalhada</option>
          <option value="Personalizada">Personalizada</option>
        </select>
      </div>

      <div>
        <label className="block font-medium text-[#E5D5BC] mb-1.5">Acabamento</label>
        <select
          value={selectedFinish}
          onChange={(e) => updateParam('acabamento', e.target.value)}
          className={selectClass}
        >
          <option value="">Todos</option>
          <option value="Polido">Polido</option>
          <option value="Fosco">Fosco</option>
          <option value="Escovado">Escovado</option>
          <option value="Diamantado">Diamantado</option>
          <option value="Misto">Misto</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block font-medium text-[#E5D5BC] mb-1.5">Largura</label>
          <select
            value={selectedWidth}
            onChange={(e) => updateParam('largura', e.target.value)}
            className={selectClass}
          >
            <option value="">Todas</option>
            {uniqueWidths.map((w) => (
              <option key={w} value={String(w)}>
                {w} mm
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium text-[#E5D5BC] mb-1.5">Espessura</label>
          <select
            value={selectedThickness}
            onChange={(e) => updateParam('espessura', e.target.value)}
            className={selectClass}
          >
            <option value="">Todas</option>
            {uniqueThicknesses.map((t) => (
              <option key={t} value={String(t)}>
                {t} mm
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block font-medium text-[#E5D5BC] mb-1.5">Pedras</label>
        <select
          value={selectedStones}
          onChange={(e) => updateParam('pedras', e.target.value)}
          className={selectClass}
        >
          <option value="">Indiferente</option>
          <option value="com">Com pedras</option>
          <option value="sem">Sem pedras</option>
        </select>
      </div>

      <div>
        <label className="block font-medium text-[#E5D5BC] mb-1.5">Disponibilidade</label>
        <select
          value={selectedAvailability}
          onChange={(e) => updateParam('disponibilidade', e.target.value)}
          className={selectClass}
        >
          <option value="">Todas</option>
          <option value="in_stock">Pronta entrega</option>
          <option value="made_to_order">Sob encomenda</option>
        </select>
      </div>

      <div>
        <label className="block font-medium text-[#E5D5BC] mb-1.5">Valor máximo (R$)</label>
        <input
          type="number"
          min="0"
          step="100"
          placeholder="Ex: 5000"
          value={maxPriceFilter}
          onChange={(e) => updateParam('precoMax', e.target.value)}
          className={`${selectClass} tabular-nums`}
        />
      </div>

      <label className="flex items-center gap-2 pt-1 cursor-pointer text-[#E5D5BC]">
        <input
          type="checkbox"
          checked={selectedFeaturedOnly}
          onChange={(e) => updateParam('destaques', e.target.checked ? 'true' : '')}
          className="accent-[#C5A059]"
        />
        <span>Somente destaques</span>
      </label>

      {conciergeWaUrl && (
        <div className="pt-4 border-t border-white/10">
          <div className="p-3.5 rounded bg-[#19191F] border border-[#C5A059]/30 space-y-2">
            <p className="font-semibold text-[#F5F2EB]">Consultoria em Tempo Real</p>
            <p className="text-[11px] text-[#9D978C] leading-relaxed">
              Precisa de ajuda com medidas ou quer adaptar algum modelo?
            </p>
            <a
              href={conciergeWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#C5A059] text-[#0B0B0D] font-semibold rounded hover:bg-[#E5D5BC]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp (11) 95207-0845
            </a>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">
      {/* Elaborated Catalog Header */}
      <div className="border-b border-white/10 pb-6 sm:pb-8 mb-6 sm:mb-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="font-engraved text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#C5A059] font-medium">
              Catálogo Oficial em Ouro 18K 750
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F2EB] mt-1">
              Alianças, Solitários &amp; Valores
            </h1>
            <p className="text-xs sm:text-sm text-[#9D978C] mt-2 max-w-2xl leading-relaxed">
              Explore todos os modelos com valores de referência, peso estimado e envio direto para
              nosso atendimento no WhatsApp (11) 95207-0845.
            </p>
          </div>
          <Link
            to="/personalizar"
            className="h-10 inline-flex items-center justify-center gap-2 px-5 rounded border border-[#C5A059]/45 bg-[#121216] text-xs font-semibold text-[#C5A059] hover:bg-[#C5A059] hover:text-[#0B0B0D] transition-colors self-start lg:self-auto whitespace-nowrap shrink-0"
          >
            Criar modelo exclusivo sob medida
          </Link>
        </div>

        {/* Separated Catalog Category Tabs */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 max-w-full">
          <button
            type="button"
            onClick={() => updateParam('categoria', '')}
            className={`h-8 sm:h-9 px-3.5 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              !selectedCategorySlug
                ? 'bg-[#C5A059] text-[#0B0B0D] font-semibold'
                : 'bg-[#121216] border border-white/10 text-[#E5D5BC]/85 hover:border-[#C5A059]/50'
            }`}
          >
            Todos os Modelos
          </button>
          {categories
            .filter((c) => c.visible)
            .sort((a, b) => a.order - b.order)
            .map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam('categoria', cat.slug)}
                className={`h-8 sm:h-9 px-3.5 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategorySlug === cat.slug
                    ? 'bg-[#C5A059] text-[#0B0B0D] font-semibold'
                    : 'bg-[#121216] border border-white/10 text-[#E5D5BC]/85 hover:border-[#C5A059]/50'
                }`}
              >
                {cat.name}
              </button>
            ))}
        </div>

        {/* Quick Price Tier Strip */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-1 max-w-full">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#9D978C] whitespace-nowrap shrink-0 mr-1">
            Faixa de Valor:
          </span>
          {(
            [
              { id: 'all', label: 'Todos os valores' },
              { id: 'up_3500', label: 'Até R$ 3.500' },
              { id: '3500_4800', label: 'R$ 3.500 – R$ 4.800' },
              { id: 'above_4800', label: 'Acima de R$ 4.800' },
            ] as const
          ).map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setPriceTier(tier.id)}
              className={`h-8 px-3 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                priceTier === tier.id
                  ? 'bg-[#C5A059] text-[#0B0B0D] font-semibold'
                  : 'bg-[#121216] border border-white/10 text-[#E5D5BC]/80 hover:border-[#C5A059]/50'
              }`}
            >
              {tier.label}
            </button>
          ))}
        </div>

        {/* Search, View Switcher & Sort Bar */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 sm:max-w-md min-w-0">
            <Search className="w-4 h-4 text-[#9D978C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => updateParam('busca', e.target.value)}
              placeholder="Pesquisar modelo, código SKU, cor..."
              className="w-full h-10 pl-9 pr-3 text-sm bg-[#121216] text-[#F5F2EB] border border-white/12 rounded focus:outline-none focus:border-[#C5A059] placeholder:text-[#9D978C]"
            />
          </div>

          <div className="grid grid-cols-3 sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden h-10 inline-flex items-center justify-center gap-1.5 px-2.5 text-xs font-medium bg-[#121216] text-[#F5F2EB] border border-white/15 rounded"
            >
              <Filter className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Filtros</span>
            </button>

            <div className="inline-flex h-10 bg-[#121216] border border-white/12 rounded p-1 justify-center">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-2.5 rounded text-xs transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#C5A059] text-[#0B0B0D] font-semibold'
                    : 'text-[#9D978C] hover:text-white'
                }`}
                title="Visualização em Grade"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Grade</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('compare')}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-2.5 rounded text-xs transition-colors ${
                  viewMode === 'compare'
                    ? 'bg-[#C5A059] text-[#0B0B0D] font-semibold'
                    : 'text-[#9D978C] hover:text-white'
                }`}
                title="Tabela Comparativa de Valores e Medidas"
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Comparativo</span>
              </button>
            </div>

            <select
              value={sortBy}
              onChange={(e) => updateParam('ordem', e.target.value)}
              aria-label="Ordenar produtos"
              className="h-10 text-xs font-medium bg-[#121216] text-[#F5F2EB] border border-white/12 rounded px-2 sm:px-3 focus:outline-none focus:border-[#C5A059] min-w-0"
            >
              <option value="featured">Destaques</option>
              <option value="price_asc">Menor valor</option>
              <option value="price_desc">Maior valor</option>
              <option value="recent">Mais recentes</option>
              <option value="name">Nome (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-[#121216] p-6 rounded-md border border-white/10 sticky top-28">
          {filterPanelContent}
        </aside>

        <div className="lg:col-span-9 min-w-0">
          <p className="text-xs text-[#9D978C] mb-4 sm:mb-5 tabular-nums">
            Exibindo <strong className="text-[#F5F2EB]">{filteredProducts.length}</strong>{' '}
            {filteredProducts.length === 1 ? 'modelo encontrado' : 'modelos encontrados'}
          </p>

          {filteredProducts.length === 0 ? (
            <div className="bg-[#121216] border border-white/10 rounded-md p-8 sm:p-12 text-center">
              <p className="font-display text-2xl text-[#F5F2EB]">
                Nenhum modelo corresponde aos filtros selecionados
              </p>
              <p className="text-xs text-[#9D978C] mt-2 max-w-md mx-auto">
                Tente remover alguns critérios ou utilize nosso configurador sob medida para montar
                sua aliança exatamente como deseja.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 px-5 py-2.5 text-xs font-semibold bg-[#C5A059] text-[#0B0B0D] rounded hover:bg-[#E5D5BC]"
              >
                Limpar filtros
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          ) : (
            <div className="bg-[#121216] border border-white/10 rounded-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#070709] text-[#C5A059] uppercase tracking-wider border-b border-white/10">
                    <tr>
                      <th className="py-3.5 px-4">Modelo</th>
                      <th className="py-3.5 px-4">Especificações</th>
                      <th className="py-3.5 px-4">Valor</th>
                      <th className="py-3.5 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {filteredProducts.map((p) => {
                      const img = p.images[0];
                      const activePrice = p.promotionalPrice ?? p.price;
                      const waUrl = buildWhatsAppUrl(
                        published.company.whatsappNumber,
                        buildWhatsAppMessage({ source: 'product', product: p })
                      );
                      return (
                        <tr key={p.id} className="hover:bg-white/[0.02]">
                          <td className="py-4 px-4">
                            <Link
                              to={`/produto/${p.slug}`}
                              className="flex items-center gap-3 group"
                            >
                              <div className="w-14 h-14 rounded overflow-hidden bg-[#19191F] shrink-0">
                                <SafeImage
                                  src={img?.url}
                                  mediaId={img?.mediaId}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <span className="font-mono-tabular text-[10px] text-[#9D978C] block">
                                  {p.sku}
                                </span>
                                <span className="font-display text-lg font-semibold text-[#F5F2EB] group-hover:text-[#C5A059]">
                                  {p.name}
                                </span>
                              </div>
                            </Link>
                          </td>
                          <td className="py-4 px-4 text-[#9D978C]">
                            <p className="text-[#E5D5BC]">
                              {p.goldType} · {p.goldColor}
                            </p>
                            <p className="mt-0.5 tabular-nums">
                              {p.widthMm}mm × {p.thicknessMm}mm · {p.estimatedWeightGrams}g · {p.finish}
                            </p>
                          </td>
                          <td className="py-4 px-4 tabular-nums">
                            {activePrice !== null && p.priceMode !== 'on_request' ? (
                              <div>
                                <span className="text-sm font-semibold text-[#C5A059] block">
                                  {formatBRL(activePrice)}{' '}
                                  <span className="text-[11px] font-normal text-[#9D978C]">
                                    /{p.priceUnit === 'pair' ? 'par' : 'unid.'}
                                  </span>
                                </span>
                                <span className="text-[11px] text-[#9D978C]">
                                  10x de {formatBRL(activePrice / 10)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-[#E5D5BC]">Sob consulta</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  addItem({
                                    id: `item-${p.id}-${Date.now()}`,
                                    productId: p.id,
                                    productName: p.name,
                                    sku: p.sku,
                                    imageUrl: img?.url || '',
                                    quantity: 1,
                                    price: activePrice,
                                    priceMode: p.priceMode,
                                    priceUnit: p.priceUnit,
                                    customization: {
                                      material: p.goldColor,
                                      model: p.model,
                                      widthMm: p.widthMm,
                                      finish: p.finish,
                                    },
                                  });
                                  addToast({ type: 'success', title: 'Adicionado à sacola' });
                                }}
                                className="p-2 border border-white/15 rounded text-[#F5F2EB] hover:border-[#C5A059]"
                                title="Adicionar à sacola"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" />
                              </button>
                              {waUrl && (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-2 bg-[#C5A059] text-[#0B0B0D] font-semibold rounded hover:bg-[#E5D5BC]"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  WhatsApp
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-80 max-w-full bg-[#121216] border-l border-white/10 h-full p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-display text-xl font-semibold text-[#F5F2EB]">
                Filtrar Catálogo
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="text-[#9D978C] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanelContent}
          </div>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
