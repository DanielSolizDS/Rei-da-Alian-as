import React, { useEffect, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Coins,
  Download,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { localKvRepo } from '../../repositories';
import {
  fetchServerCapabilities,
  requestAiSuggestion,
  ServerCapabilities,
} from '../../services/apiServices';
import {
  createFullBackupArchive,
  downloadJsonFile,
  restoreFullBackupArchive,
} from '../../services/backupService';
import { useAdminStore } from '../../stores/useAdminStore';
import { useCatalogStore } from '../../stores/useCatalogStore';
import { useSiteConfigStore } from '../../stores/useSiteConfigStore';
import { useToastStore } from '../../stores/useToastStore';
import { Coupon, CustomerReview, IntegrationStatusType } from '../../types';
import { exportProductsToCsv } from '../../utils/csvExport';
import { formatBRL, formatDateTimeBR } from '../../utils/formatters';
import { calculateGoldPricing } from '../../utils/goldPricing';
import { normalizeWhatsAppNumber } from '../../utils/whatsapp';

export const GoldPricingModule: React.FC = () => {
  const { goldPricing, updateGoldPricing } = useAdminStore();
  const { products, upsertProduct } = useCatalogStore();
  const { addToast } = useToastStore();

  const [pureGold, setPureGold] = useState(goldPricing.pureGoldPricePerGram);
  const [purity, setPurity] = useState(goldPricing.defaultPurity);
  const [weight, setWeight] = useState(10);
  const [fabCost, setFabCost] = useState(goldPricing.defaultFabricationCost);
  const [finCost, setFinCost] = useState(goldPricing.defaultFinishCost);
  const [stoneCost, setStoneCost] = useState(goldPricing.defaultStoneCost);
  const [engCost, setEngCost] = useState(goldPricing.defaultEngravingCost);
  const [packCost, setPackCost] = useState(goldPricing.defaultPackagingCost);
  const [taxes, setTaxes] = useState(goldPricing.defaultTaxesPercent);
  const [margin, setMargin] = useState(goldPricing.defaultMarginPercent);
  const [maxDiscount, setMaxDiscount] = useState(goldPricing.maxAuthorizedDiscountPercent);
  const [targetProductId, setTargetProductId] = useState(products[0]?.id || '');

  const breakdown = calculateGoldPricing({
    pureGoldPricePerGram: pureGold,
    purityFactor: purity,
    pieceWeightGrams: weight,
    fabricationCost: fabCost,
    finishCost: finCost,
    stoneCost,
    engravingCost: engCost,
    packagingCost: packCost,
    taxesPercent: taxes,
    marginPercent: margin,
    maxAuthorizedDiscountPercent: maxDiscount,
  });

  const handleSaveGoldReference = () => {
    updateGoldPricing({
      ...goldPricing,
      pureGoldPricePerGram: pureGold,
      defaultPurity: purity,
      defaultFabricationCost: fabCost,
      defaultFinishCost: finCost,
      defaultStoneCost: stoneCost,
      defaultEngravingCost: engCost,
      defaultPackagingCost: packCost,
      defaultTaxesPercent: taxes,
      defaultMarginPercent: margin,
      maxAuthorizedDiscountPercent: maxDiscount,
    });
    addToast({
      type: 'success',
      title: 'Referência de ouro salva',
      description: 'Preços públicos dos produtos NÃO foram alterados automaticamente.',
    });
  };

  const handleApplyToSelectedProduct = () => {
    const product = products.find((p) => p.id === targetProductId);
    if (!product) return;
    upsertProduct({
      ...product,
      internalCost: Number(breakdown.totalDirectCost.toFixed(2)),
      marginPercent: Number(breakdown.grossMarginOnSalePercent.toFixed(2)),
      price: Number(breakdown.suggestedSellingPrice.toFixed(2)),
      priceMode: 'fixed',
      pricingSource: 'calculated',
      isDemo: false,
    });
    addToast({
      type: 'success',
      title: `Preço aprovado e aplicado em ${product.sku}`,
      description: `Valor público: ${formatBRL(breakdown.suggestedSellingPrice)}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#141414]">
            Gestão de Precificação do Ouro
          </h1>
          <p className="text-xs text-[#666666] mt-0.5">
            Última atualização da cotação manual: {formatDateTimeBR(goldPricing.updatedAt)} ·
            Integração futura com API de cotação: Não configurada.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSaveGoldReference}
          className="px-4 py-2 text-xs font-semibold bg-[#141414] text-white rounded hover:bg-[#96743B]"
        >
          Salvar Parâmetros Base
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#141414]/10 rounded-md p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Cotação Ouro Puro 24K (R$/g)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={pureGold}
              onChange={(e) => setPureGold(Number.parseFloat(e.target.value) || 0)}
              className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Teor do Ouro</label>
            <select
              value={purity}
              onChange={(e) => setPurity(Number.parseFloat(e.target.value))}
              className="w-full border border-[#141414]/15 rounded px-3 py-2 bg-white"
            >
              <option value={0.75}>Ouro 18K (750 — 75%)</option>
              <option value={0.585}>Ouro 14K (585 — 58,5%)</option>
              <option value={0.416}>Ouro 10K (416 — 41,6%)</option>
              <option value={1}>Ouro Puro 24K (100%)</option>
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">Peso da Peça / Par (g)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={weight}
              onChange={(e) => setWeight(Number.parseFloat(e.target.value) || 0)}
              className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Custo de Fabricação (R$)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={fabCost}
              onChange={(e) => setFabCost(Number.parseFloat(e.target.value) || 0)}
              className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Acabamento (R$)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={finCost}
              onChange={(e) => setFinCost(Number.parseFloat(e.target.value) || 0)}
              className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Pedras / Cravação (R$)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={stoneCost}
              onChange={(e) => setStoneCost(Number.parseFloat(e.target.value) || 0)}
              className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Gravação + Embalagem (R$)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.01"
                min="0"
                value={engCost}
                onChange={(e) => setEngCost(Number.parseFloat(e.target.value) || 0)}
                placeholder="Gravação"
                className="w-full border border-[#141414]/15 rounded px-2.5 py-2 font-mono-tabular"
              />
              <input
                type="number"
                step="0.01"
                min="0"
                value={packCost}
                onChange={(e) => setPackCost(Number.parseFloat(e.target.value) || 0)}
                placeholder="Embalagem"
                className="w-full border border-[#141414]/15 rounded px-2.5 py-2 font-mono-tabular"
              />
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1">Taxas / Impostos sobre Venda (%)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={taxes}
              onChange={(e) => setTaxes(Number.parseFloat(e.target.value) || 0)}
              className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Margem Líquida Desejada s/ Venda (%)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={margin}
              onChange={(e) => setMargin(Number.parseFloat(e.target.value) || 0)}
              className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Desconto Máximo Autorizado (%)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(Number.parseFloat(e.target.value) || 0)}
              className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
            />
          </div>
        </div>

        {/* Memory of Calculation */}
        <div className="lg:col-span-5 bg-white border border-[#141414]/10 rounded-md p-6 space-y-4 text-xs">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#96743B]" />
            <h2 className="font-display text-2xl font-semibold text-[#141414]">
              Memória de Cálculo
            </h2>
          </div>

          <dl className="space-y-2 border-y border-[#141414]/10 py-4 tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[#666666]">Grama efetivo ({Math.round(purity * 1000)} milésimos)</dt>
              <dd className="font-medium">{formatBRL(breakdown.effectiveGoldPricePerGram)} / g</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#666666]">Custo de ouro ({weight}g)</dt>
              <dd className="font-medium">{formatBRL(breakdown.goldMaterialCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#666666]">Custos adicionais diretos</dt>
              <dd className="font-medium">{formatBRL(breakdown.directAdditionalCosts)}</dd>
            </div>
            <div className="flex justify-between font-semibold text-[#141414] pt-1 border-t border-[#141414]/8">
              <dt>Custo Direto Total</dt>
              <dd>{formatBRL(breakdown.totalDirectCost)}</dd>
            </div>
            <div className="flex justify-between pt-2">
              <dt className="text-[#666666]">Taxas estimadas ({taxes}%)</dt>
              <dd>{formatBRL(breakdown.taxesAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#666666]">Lucro líquido projetado</dt>
              <dd className="text-green-700 font-medium">{formatBRL(breakdown.netProfitAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#666666]">Margem sobre venda vs. Markup sobre custo</dt>
              <dd className="font-mono-tabular">
                {breakdown.grossMarginOnSalePercent.toFixed(1)}% / {breakdown.markupOnCostPercent.toFixed(1)}%
              </dd>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#141414] pt-2 border-t border-[#141414]/10">
              <dt>Preço Sugerido de Venda</dt>
              <dd>{formatBRL(breakdown.suggestedSellingPrice)}</dd>
            </div>
            <div className="flex justify-between text-[11px] text-[#666666]">
              <dt>Piso com desconto máximo ({maxDiscount}%)</dt>
              <dd>{formatBRL(breakdown.minimumPriceWithMaxDiscount)}</dd>
            </div>
          </dl>

          {breakdown.warnings.map((w, i) => (
            <p key={i} className="p-2.5 bg-amber-50 border border-amber-200 rounded text-amber-800">
              {w}
            </p>
          ))}

          <div className="space-y-2 pt-2">
            <label className="block font-medium">Aprovar e aplicar preço calculado a um produto:</label>
            <select
              value={targetProductId}
              onChange={(e) => setTargetProductId(e.target.value)}
              className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleApplyToSelectedProduct}
              className="w-full py-2.5 bg-[#141414] text-white font-medium rounded hover:bg-[#96743B]"
            >
              Aprovar e Atualizar Preço do Produto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const FinancePaymentsModule: React.FC<{ tab: 'finance' | 'payments' }> = ({ tab }) => {
  const { orders, quotes } = useAdminStore();
  const { published, publishDirect } = useSiteConfigStore();
  const { addToast } = useToastStore();
  const [caps, setCaps] = useState<ServerCapabilities | null>(null);

  useEffect(() => {
    fetchServerCapabilities().then(setCaps);
  }, []);

  const approvedOrders = orders.filter((o) => o.status === 'Pagamento aprovado');
  const approvedTotal = approvedOrders.reduce((s, o) => s + (o.totalValue || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#141414]">
          {tab === 'finance' ? 'Financeiro Local' : 'Pagamentos & Mercado Pago'}
        </h1>
        <p className="text-xs text-[#666666] mt-0.5">
          Sem servidor autenticado, banco compartilhado e credenciais válidas, o pagamento
          automatizado permanece desabilitado.
        </p>
      </div>

      {tab === 'finance' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#141414]/10 rounded-md p-5">
            <p className="text-xs text-[#666666]">Pagamentos Aprovados (Local)</p>
            <p className="text-2xl font-semibold text-[#141414] mt-1 tabular-nums">
              {formatBRL(approvedTotal)}
            </p>
          </div>
          <div className="bg-white border border-[#141414]/10 rounded-md p-5">
            <p className="text-xs text-[#666666]">Pedidos Aguardando Pagamento</p>
            <p className="text-2xl font-semibold text-[#141414] mt-1 tabular-nums">
              {orders.filter((o) => o.status === 'Aguardando pagamento').length}
            </p>
          </div>
          <div className="bg-white border border-[#141414]/10 rounded-md p-5">
            <p className="text-xs text-[#666666]">Orçamentos em Negociação</p>
            <p className="text-2xl font-semibold text-[#141414] mt-1 tabular-nums">
              {quotes.filter((q) => q.status === 'Em negociação').length}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white border border-[#141414]/10 rounded-md p-6 space-y-5 text-xs">
        <div className="flex items-center justify-between border-b border-[#141414]/10 pb-3">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-[#96743B]" />
            <h2 className="font-display text-2xl font-semibold">
              Modos de Operação — Mercado Pago
            </h2>
          </div>
          <span
            className={`px-2.5 py-1 rounded text-[11px] font-medium ${
              caps?.mercadoPagoConfigured
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-[#F8F5EE] text-[#666666] border border-[#141414]/10'
            }`}
          >
            {caps?.mercadoPagoConfigured
              ? `Servidor MP (${caps.mercadoPagoEnv})`
              : 'Credenciais MP não configuradas no servidor'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              id: 'quote_only',
              title: 'Modo 1 — Somente Orçamento',
              desc: 'Padrão MVP 1.0. Sem cobrança automática; negociação direta e aprovação manual.',
            },
            {
              id: 'payment_link',
              title: 'Modo 2 — Link de Pagamento',
              desc: 'Associe links HTTPS oficiais gerados no Mercado Pago aos orçamentos ou pedidos.',
            },
            {
              id: 'checkout_pro',
              title: 'Modo 3 — Checkout Pro (API)',
              desc: 'Usa rotas seguras /api/payments/* com Access Token em variável de ambiente e webhook assinado.',
            },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                if (m.id === 'checkout_pro' && !caps?.mercadoPagoConfigured) {
                  addToast({
                    type: 'warning',
                    title: 'Credenciais do servidor ausentes',
                    description: 'Configure MERCADO_PAGO_ACCESS_TOKEN nos Secrets do servidor.',
                  });
                  return;
                }
                publishDirect({
                  ...published,
                  mercadoPagoMode: m.id as typeof published.mercadoPagoMode,
                });
                addToast({ type: 'success', title: `${m.title} ativado` });
              }}
              className={`p-4 text-left rounded border transition-colors ${
                published.mercadoPagoMode === m.id
                  ? 'border-[#C5A059] bg-[#F8F5EE]'
                  : 'border-[#141414]/15 hover:border-[#C5A059]/60'
              }`}
            >
              <p className="font-semibold text-sm text-[#141414]">{m.title}</p>
              <p className="text-[#666666] mt-1.5 leading-relaxed">{m.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CouponsReviewsModule: React.FC<{ mode: 'coupons' | 'reviews' }> = ({ mode }) => {
  const { coupons, upsertCoupon, deleteCoupon, reviews, upsertReview, deleteReview } =
    useCatalogStore();
  const { addToast } = useToastStore();

  const [code, setCode] = useState('');
  const [discountValue, setDiscountValue] = useState(5);
  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revRating, setRevRating] = useState(5);

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const item: Coupon = {
      id: `cup-${Date.now()}`,
      code: code.trim().toUpperCase(),
      description: `Desconto de ${discountValue}%`,
      discountType: 'percent',
      discountValue,
      active: true,
      createdAt: new Date().toISOString(),
    };
    upsertCoupon(item);
    setCode('');
    addToast({ type: 'success', title: 'Cupom cadastrado' });
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    const item: CustomerReview = {
      id: `rev-${Date.now()}`,
      customerName: revName.trim(),
      city: revCity.trim(),
      rating: revRating,
      comment: revComment.trim(),
      verifiedPurchase: true,
      visible: true,
      createdAt: new Date().toISOString(),
    };
    upsertReview(item);
    setRevName('');
    setRevCity('');
    setRevComment('');
    addToast({ type: 'success', title: 'Avaliação real publicada na vitrine' });
  };

  if (mode === 'coupons') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-3xl font-semibold text-[#141414]">Cupons Comerciais</h1>
        <form
          onSubmit={handleAddCoupon}
          className="bg-white border border-[#141414]/10 rounded-md p-5 flex flex-wrap gap-3 items-end text-xs"
        >
          <div>
            <label className="block font-medium mb-1">Código</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ex: NOIVOS10"
              className="border border-[#141414]/15 rounded px-3 py-2 uppercase"
              required
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Desconto (%)</label>
            <input
              type="number"
              min="1"
              max="50"
              value={discountValue}
              onChange={(e) => setDiscountValue(Number(e.target.value))}
              className="border border-[#141414]/15 rounded px-3 py-2 w-24"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-[#141414] text-white rounded hover:bg-[#96743B]"
          >
            Criar Cupom
          </button>
        </form>
        <div className="bg-white border border-[#141414]/10 rounded-md divide-y divide-[#141414]/8 text-xs">
          {coupons.length === 0 ? (
            <p className="p-8 text-center text-[#666666]">Nenhum cupom cadastrado.</p>
          ) : (
            coupons.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between">
                <div>
                  <span className="font-mono-tabular font-semibold">{c.code}</span>
                  <span className="ml-3 text-[#666666]">{c.description}</span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCoupon(c.id)}
                  className="text-red-700 hover:underline"
                >
                  Excluir
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#141414]">
          Avaliações Reais de Clientes
        </h1>
        <p className="text-xs text-[#666666] mt-0.5">
          Enquanto não houver avaliações reais cadastradas aqui, a seção de depoimentos fica
          automaticamente oculta na vitrine.
        </p>
      </div>
      <form
        onSubmit={handleAddReview}
        className="bg-white border border-[#141414]/10 rounded-md p-5 space-y-3 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={revName}
            onChange={(e) => setRevName(e.target.value)}
            placeholder="Nome do cliente *"
            required
            className="border border-[#141414]/15 rounded px-3 py-2"
          />
          <input
            type="text"
            value={revCity}
            onChange={(e) => setRevCity(e.target.value)}
            placeholder="Cidade / UF"
            className="border border-[#141414]/15 rounded px-3 py-2"
          />
          <select
            value={revRating}
            onChange={(e) => setRevRating(Number(e.target.value))}
            className="border border-[#141414]/15 rounded px-3 py-2 bg-white"
          >
            <option value={5}>5 estrelas</option>
            <option value={4}>4 estrelas</option>
          </select>
        </div>
        <textarea
          rows={2}
          value={revComment}
          onChange={(e) => setRevComment(e.target.value)}
          placeholder="Depoimento real autorizado pelo cliente *"
          required
          className="w-full border border-[#141414]/15 rounded px-3 py-2"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-[#141414] text-white rounded hover:bg-[#96743B]"
        >
          Cadastrar Avaliação Real
        </button>
      </form>

      <div className="bg-white border border-[#141414]/10 rounded-md divide-y divide-[#141414]/8 text-xs">
        {reviews.length === 0 ? (
          <p className="p-8 text-center text-[#666666]">
            Nenhuma avaliação real cadastrada (seção oculta na Home).
          </p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="p-4 flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">
                  {r.customerName} {r.city ? `· ${r.city}` : ''} — {r.rating}/5
                </p>
                <p className="text-[#666666] mt-1">“{r.comment}”</p>
              </div>
              <button
                type="button"
                onClick={() => deleteReview(r.id)}
                className="text-red-700 hover:underline shrink-0"
              >
                Excluir
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const ReportsAiModule: React.FC = () => {
  const { products } = useCatalogStore();
  const { quotes, orders, authToken } = useAdminStore();
  const { addToast } = useToastStore();

  const [aiTask, setAiTask] = useState<'product_description' | 'instagram_caption' | 'seo_keywords' | 'whatsapp_script'>('product_description');
  const [aiContext, setAiContext] = useState('');
  const [aiResult, setAiResult] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  const handleGenerateAi = async () => {
    if (!aiContext.trim()) {
      addToast({ type: 'error', title: 'Informe o contexto ou modelo para sugestão.' });
      return;
    }
    setLoadingAi(true);
    try {
      const res = await requestAiSuggestion({ task: aiTask, context: aiContext }, authToken);
      setAiResult(res.text);
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Assistente Gemini não configurado',
        description:
          err instanceof Error
            ? err.message
            : 'Configure GEMINI_API_KEY no servidor para usar sugestões automáticas.',
      });
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#141414]">
          Relatórios & Assistente Editorial (IA)
        </h1>
        <p className="text-xs text-[#666666] mt-0.5">
          Exporte relatórios operacionais reais ou gere rascunhos editoriais para revisão humana.
        </p>
      </div>

      <div className="bg-white border border-[#141414]/10 rounded-md p-6 flex flex-wrap gap-3 items-center justify-between text-xs">
        <div>
          <p className="font-semibold text-sm text-[#141414]">Exportação de Relatórios Locais</p>
          <p className="text-[#666666] mt-0.5">
            {products.length} produtos · {quotes.length} orçamentos · {orders.length} pedidos
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              const csv = exportProductsToCsv(products, true);
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'relatorio-produtos-rda.csv';
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
          >
            <Download className="w-3.5 h-3.5" />
            Relatório Produtos (CSV)
          </button>
          <button
            type="button"
            onClick={() => downloadJsonFile('relatorio-orcamentos-rda.json', quotes)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
          >
            <Download className="w-3.5 h-3.5" />
            Orçamentos (JSON)
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#141414]/10 rounded-md p-6 space-y-4 text-xs">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#96743B]" />
          <h2 className="font-display text-2xl font-semibold">
            Assistente Editorial Opcional (Gemini API — Servidor)
          </h2>
        </div>
        <p className="text-[#666666]">
          Toda sugestão exige revisão e aprovação humana antes da publicação. A IA é instruída a
          nunca inventar especificações técnicas, composição do ouro, certificações ou preços.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={aiTask}
            onChange={(e) => setAiTask(e.target.value as typeof aiTask)}
            className="border border-[#141414]/15 rounded px-3 py-2 bg-white"
          >
            <option value="product_description">Descrição comercial de produto</option>
            <option value="instagram_caption">Legenda para Instagram</option>
            <option value="seo_keywords">Palavras-chave de SEO</option>
            <option value="whatsapp_script">Mensagem de atendimento WhatsApp</option>
          </select>
          <input
            type="text"
            value={aiContext}
            onChange={(e) => setAiContext(e.target.value)}
            placeholder="Informe apenas dados reais (ex: Aliança ouro 18K 5mm anatômica polida)"
            className="sm:col-span-2 border border-[#141414]/15 rounded px-3 py-2"
          />
        </div>
        <button
          type="button"
          disabled={loadingAi}
          onClick={handleGenerateAi}
          className="px-4 py-2 bg-[#141414] text-white font-medium rounded hover:bg-[#96743B] disabled:opacity-50"
        >
          {loadingAi ? 'Gerando rascunho...' : 'Gerar Rascunho para Aprovação'}
        </button>
        {aiResult && (
          <div className="p-4 rounded bg-[#F8F5EE] border border-[#C5A059]/40 space-y-2">
            <p className="font-semibold text-[#96743B]">Rascunho gerado (aguardando aprovação):</p>
            <textarea
              rows={5}
              value={aiResult}
              onChange={(e) => setAiResult(e.target.value)}
              className="w-full border border-[#141414]/15 rounded p-2.5 bg-white text-sm"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export const IntegrationsSettingsModule: React.FC<{ tab: 'integrations' | 'settings' }> = ({
  tab,
}) => {
  const { published, publishDirect } = useSiteConfigStore();
  const { addToast } = useToastStore();
  const [caps, setCaps] = useState<ServerCapabilities | null>(null);
  const [company, setCompany] = useState(published.company);

  const checkServer = async () => {
    const c = await fetchServerCapabilities();
    setCaps(c);
  };

  useEffect(() => {
    checkServer();
  }, []);

  const statusBadge = (status: IntegrationStatusType) => {
    switch (status) {
      case 'verified':
        return 'text-green-700 bg-green-50 border-green-200';
      case 'configured':
        return 'text-[#96743B] bg-[#F8F5EE] border-[#C5A059]/40';
      case 'error':
        return 'text-red-700 bg-red-50 border-red-200';
      case 'unavailable_local':
        return 'text-[#666666] bg-neutral-100 border-neutral-200';
      default:
        return 'text-[#666666] bg-white border-[#141414]/15';
    }
  };

  const statusLabel = (status: IntegrationStatusType) => {
    switch (status) {
      case 'verified':
        return 'Conexão verificada';
      case 'configured':
        return 'Configurado';
      case 'error':
        return 'Erro de configuração';
      case 'unavailable_local':
        return 'Indisponível no modo local';
      default:
        return 'Não configurado';
    }
  };

  if (tab === 'integrations') {
    const computedIntegrations = published.integrations.map((intg) => {
      if (intg.id === 'whatsapp') {
        const hasWa = normalizeWhatsAppNumber(published.company.whatsappNumber).length >= 10;
        return { ...intg, status: (hasWa ? 'configured' : 'not_configured') as IntegrationStatusType };
      }
      if (intg.id === 'instagram') {
        return {
          ...intg,
          status: (published.company.instagramUrl ? 'configured' : 'not_configured') as IntegrationStatusType,
        };
      }
      if (intg.id === 'mercado_pago') {
        return {
          ...intg,
          status: (caps?.mercadoPagoConfigured ? 'verified' : 'not_configured') as IntegrationStatusType,
        };
      }
      if (intg.id === 'gemini_ai') {
        return {
          ...intg,
          status: (caps?.geminiConfigured ? 'verified' : 'not_configured') as IntegrationStatusType,
        };
      }
      return intg;
    });

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#141414]">
              Central de Integrações
            </h1>
            <p className="text-xs text-[#666666] mt-0.5">
              Status reais verificados — nenhuma integração é marcada como conectada sem
              confirmação efetiva.
            </p>
          </div>
          <button
            type="button"
            onClick={checkServer}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Verificar Servidor
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {computedIntegrations.map((intg) => (
            <div
              key={intg.id}
              className="bg-white border border-[#141414]/10 rounded-md p-5 flex flex-col justify-between gap-4 text-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-sm text-[#141414]">{intg.name}</h2>
                  <span className={`px-2 py-0.5 rounded border text-[10px] shrink-0 ${statusBadge(intg.status)}`}>
                    {statusLabel(intg.status)}
                  </span>
                </div>
                <p className="text-[#666666] mt-2 leading-relaxed">{intg.description}</p>
              </div>
              {['google_analytics', 'google_tag_manager', 'meta_pixel', 'google_search_console'].includes(
                intg.id
              ) && (
                <div>
                  <input
                    type="text"
                    value={intg.publicIdOrUrl || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      publishDirect({
                        ...published,
                        integrations: published.integrations.map((x) =>
                          x.id === intg.id
                            ? {
                                ...x,
                                publicIdOrUrl: val,
                                status: val.trim() ? 'configured' : 'not_configured',
                              }
                            : x
                        ),
                      });
                    }}
                    placeholder="ID público de medição"
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-1.5 font-mono-tabular"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#141414]">
        Configurações Públicas da Empresa
      </h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          publishDirect({ ...published, company });
          addToast({ type: 'success', title: 'Dados da empresa publicados localmente' });
        }}
        className="bg-white border border-[#141414]/10 rounded-md p-6 space-y-4 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-medium mb-1">Nome Comercial</label>
            <input
              type="text"
              value={company.tradeName}
              onChange={(e) => setCompany({ ...company, tradeName: e.target.value })}
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Razão Social</label>
            <input
              type="text"
              value={company.legalName}
              onChange={(e) => setCompany({ ...company, legalName: e.target.value })}
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">CNPJ</label>
            <input
              type="text"
              value={company.cnpj}
              onChange={(e) => setCompany({ ...company, cnpj: e.target.value })}
              placeholder="00.000.000/0001-00"
              className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-medium mb-1">
              WhatsApp Oficial (somente dígitos com DDI 55)
            </label>
            <input
              type="text"
              value={company.whatsappNumber}
              onChange={(e) => setCompany({ ...company, whatsappNumber: e.target.value })}
              placeholder="Ex: 5511999999999"
              className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Telefone</label>
            <input
              type="text"
              value={company.phone}
              onChange={(e) => setCompany({ ...company, phone: e.target.value })}
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">E-mail Comercial</label>
            <input
              type="email"
              value={company.email}
              onChange={(e) => setCompany({ ...company, email: e.target.value })}
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block font-medium mb-1">Endereço Completo</label>
            <input
              type="text"
              value={company.address}
              onChange={(e) => setCompany({ ...company, address: e.target.value })}
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Horário de Atendimento</label>
            <input
              type="text"
              value={company.businessHours}
              onChange={(e) => setCompany({ ...company, businessHours: e.target.value })}
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Instagram (@perfil)</label>
            <input
              type="text"
              value={company.instagramHandle}
              onChange={(e) => setCompany({ ...company, instagramHandle: e.target.value })}
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">URL do Instagram (HTTPS)</label>
            <input
              type="url"
              value={company.instagramUrl}
              onChange={(e) => setCompany({ ...company, instagramUrl: e.target.value })}
              placeholder="https://instagram.com/..."
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label className="block font-medium mb-1">Política de Privacidade</label>
          <textarea
            rows={3}
            value={company.privacyPolicy}
            onChange={(e) => setCompany({ ...company, privacyPolicy: e.target.value })}
            className="w-full border border-[#141414]/15 rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Política de Troca e Devolução</label>
          <textarea
            rows={2}
            value={company.exchangePolicy}
            onChange={(e) => setCompany({ ...company, exchangePolicy: e.target.value })}
            className="w-full border border-[#141414]/15 rounded px-3 py-2"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#141414] text-white font-semibold rounded hover:bg-[#96743B]"
        >
          <CheckCircle2 className="w-4 h-4" />
          Salvar Configurações
        </button>
      </form>
    </div>
  );
};

export const BackupRestoreModule: React.FC = () => {
  const { refreshFromStorage: refreshCatalog } = useCatalogStore();
  const { refreshFromStorage: refreshAdmin } = useAdminStore();
  const { refreshFromStorage: refreshSite } = useSiteConfigStore();
  const { addToast } = useToastStore();

  const [exporting, setExporting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExportFull = async () => {
    setExporting(true);
    try {
      const archive = await createFullBackupArchive();
      downloadJsonFile(
        `backup-rei-das-aliancas-${new Date().toISOString().slice(0, 10)}.json`,
        archive
      );
      addToast({ type: 'success', title: 'Backup completo exportado com mídias' });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Erro ao gerar backup',
        description: err instanceof Error ? err.message : 'Erro desconhecido.',
      });
    } finally {
      setExporting(false);
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = await restoreFullBackupArchive(text);
      refreshCatalog();
      refreshAdmin();
      refreshSite();
      addToast({
        type: 'success',
        title: 'Backup restaurado com sucesso',
        description: `${result.restoredKeys} coleções e ${result.restoredMediaCount} arquivos restaurados.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Falha ao restaurar backup',
        description: err instanceof Error ? err.message : 'Arquivo inválido.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#141414]">
        Backup & Restauração Local
      </h1>

      <div className="bg-[#F8F5EE] border border-[#C5A059]/45 rounded-md p-5 flex items-start gap-3 text-xs text-[#141414] leading-relaxed">
        <ShieldAlert className="w-5 h-5 text-[#96743B] shrink-0 mt-0.5" />
        <div>
          <strong>Importante sobre dados locais (LocalStorage + IndexedDB):</strong> Todos os
          cadastros, orçamentos, configurações e mídias desta versão pertencem exclusivamente a este
          navegador e à origem do site atual. Dados gravados em um computador não aparecem
          automaticamente em outro aparelho, e a limpeza dos dados do navegador pode apagar os
          registros. Exporte backups regularmente.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
        <div className="bg-white border border-[#141414]/10 rounded-md p-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold">Exportar Backup Completo</h2>
            <p className="text-[#666666] mt-2 leading-relaxed">
              Gera um arquivo JSON restaurável contendo produtos, configurações, orçamentos, pedidos
              e arquivos binários do IndexedDB.
            </p>
          </div>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportFull}
            className="inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#141414] text-white font-medium rounded hover:bg-[#96743B] disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {exporting ? 'Empacotando...' : 'Exportar Backup (.json)'}
          </button>
        </div>

        <div className="bg-white border border-[#141414]/10 rounded-md p-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold">Restaurar Backup</h2>
            <p className="text-[#666666] mt-2 leading-relaxed">
              Substitui os dados locais atuais pelo conteúdo validado de um backup previamente
              exportado.
            </p>
          </div>
          <label className="inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-[#141414]/20 font-medium rounded hover:bg-[#F8F5EE] cursor-pointer">
            <Upload className="w-4 h-4" />
            Selecionar Arquivo de Backup
            <input type="file" accept=".json" onChange={handleRestoreFile} className="hidden" />
          </label>
        </div>

        <div className="bg-white border border-[#141414]/10 rounded-md p-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-red-700">Reiniciar Dados</h2>
            <p className="text-[#666666] mt-2 leading-relaxed">
              Apaga todas as chaves <code className="font-mono-tabular">rda:v1:</code> deste
              navegador e restaura o estado inicial.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-red-300 text-red-700 bg-red-50 font-medium rounded hover:bg-red-100"
          >
            <Trash2 className="w-4 h-4" />
            Limpar Dados Locais
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Apagar todos os dados locais?"
        description="Todos os produtos, orçamentos, pedidos e ajustes visuais salvos neste navegador serão apagados."
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          localKvRepo.clearAll();
          await import('../../repositories').then((m) => m.repositories.mediaBinary.clearAllBinaries());
          refreshCatalog();
          refreshAdmin();
          refreshSite();
          setConfirmReset(false);
          addToast({ type: 'info', title: 'Armazenamento local reiniciado' });
        }}
      />
    </div>
  );
};
