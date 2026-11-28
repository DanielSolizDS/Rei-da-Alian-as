import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Database,
  FileText,
  Package,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAdminStore } from '../../stores/useAdminStore';
import { useCatalogStore } from '../../stores/useCatalogStore';
import { formatDateTimeBR } from '../../utils/formatters';

interface DashboardModuleProps {
  onNavigateTab: (tab: string) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({ onNavigateTab }) => {
  const { products } = useCatalogStore();
  const { quotes, orders, activities } = useAdminStore();
  const [period, setPeriod] = useState<'7d' | '30d' | 'all'>('30d');

  const cutoffTime = useMemo(() => {
    const now = Date.now();
    if (period === '7d') return now - 7 * 24 * 60 * 60 * 1000;
    if (period === '30d') return now - 30 * 24 * 60 * 60 * 1000;
    return 0;
  }, [period]);

  const filteredQuotes = useMemo(
    () => quotes.filter((q) => new Date(q.createdAt).getTime() >= cutoffTime),
    [quotes, cutoffTime]
  );

  const filteredOrders = useMemo(
    () => orders.filter((o) => new Date(o.createdAt).getTime() >= cutoffTime),
    [orders, cutoffTime]
  );

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.status === 'active').length;
  const inactiveProducts = products.filter((p) => p.status !== 'active').length;
  const approvedQuotes = filteredQuotes.filter(
    (q) => q.status === 'Aprovado' || q.status === 'Convertido em pedido'
  ).length;
  const confirmedPayments = filteredOrders.filter(
    (o) => o.status === 'Pagamento aprovado'
  ).length;

  const lowStockProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          !p.madeToOrder &&
          p.variants.some((v) => v.stock <= v.minStock)
      ),
    [products]
  );

  const topRequestedProducts = useMemo(() => {
    const counts: Record<string, { name: string; count: number }> = {};
    for (const q of filteredQuotes) {
      for (const item of q.items) {
        const key = item.sku || item.productName;
        if (!counts[key]) counts[key] = { name: item.productName, count: 0 };
        counts[key].count += item.quantity;
      }
    }
    return Object.values(counts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [filteredQuotes]);

  const chartData = useMemo(() => {
    const statuses = [
      'Novo',
      'Em atendimento',
      'Orçamento enviado',
      'Aprovado',
      'Convertido em pedido',
    ];
    return statuses.map((st) => ({
      status: st,
      quantidade: filteredQuotes.filter((q) => q.status === st).length,
    }));
  }, [filteredQuotes]);

  const kpis = [
    { label: 'Produtos Cadastrados', value: totalProducts, icon: Package },
    { label: 'Produtos Ativos / Inativos', value: `${activeProducts} / ${inactiveProducts}`, icon: TrendingUp },
    { label: 'Orçamentos (Local)', value: filteredQuotes.length, icon: FileText },
    { label: 'Orçamentos Aprovados', value: approvedQuotes, icon: FileText },
    { label: 'Pedidos Registrados', value: filteredOrders.length, icon: ShoppingBag },
    { label: 'Pagamentos Confirmados', value: confirmedPayments, icon: ShoppingBag },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#141414]">
            Dashboard Operacional
          </h1>
          <p className="text-xs text-[#666666] mt-0.5">
            Indicadores calculados exclusivamente a partir dos registros reais existentes neste
            navegador.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex bg-white border border-[#141414]/12 rounded p-1 text-xs">
            {(
              [
                { id: '7d', label: '7 dias' },
                { id: '30d', label: '30 dias' },
                { id: 'all', label: 'Todo período' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`px-3 py-1.5 rounded font-medium transition-colors ${
                  period === opt.id
                    ? 'bg-[#141414] text-white'
                    : 'text-[#666666] hover:text-[#141414]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Local vs Future Sync Clarification */}
      <div className="bg-white border border-[#141414]/10 rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start sm:items-center gap-2.5 text-[#666666]">
          <Database className="w-4 h-4 text-[#96743B] shrink-0" />
          <span>
            <strong className="text-[#141414]">Modo Local Ativo:</strong> Orçamentos e pedidos
            exibidos pertencem apenas a este navegador/origem. Sincronização multi-dispositivo
            disponível na Fase 2.
          </span>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('backup')}
          className="text-[#96743B] font-medium hover:underline whitespace-nowrap shrink-0"
        >
          Exportar backup
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white border border-[#141414]/10 rounded-md p-5 flex items-start justify-between"
            >
              <div>
                <p className="text-xs text-[#666666]">{kpi.label}</p>
                <p className="text-2xl font-semibold text-[#141414] mt-1 tabular-nums">
                  {kpi.value}
                </p>
              </div>
              <Icon className="w-5 h-5 text-[#C5A059]" />
            </div>
          );
        })}
      </div>

      {/* Charts + Top Requested + Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#141414]/10 rounded-md p-6">
          <h2 className="font-display text-xl font-semibold text-[#141414] mb-4">
            Funil de Orçamentos Registrados
          </h2>
          {filteredQuotes.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center bg-[#F8F5EE]/50 rounded border border-dashed border-[#141414]/15 p-6">
              <p className="text-sm font-medium text-[#141414]">Nenhum orçamento registrado ainda</p>
              <p className="text-xs text-[#666666] mt-1 max-w-sm">
                Assim que clientes enviarem solicitações pela sacola ou você cadastrar um orçamento
                manualmente, os números reais aparecerão aqui.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('quotes')}
                className="mt-4 px-4 py-2 text-xs font-medium bg-[#141414] text-white rounded hover:bg-[#96743B]"
              >
                Ir para Orçamentos
              </button>
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="quantidade" fill="#C5A059" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#141414]/10 rounded-md p-5">
            <h2 className="font-display text-xl font-semibold text-[#141414] mb-3">
              Modelos Mais Solicitados
            </h2>
            {topRequestedProducts.length === 0 ? (
              <p className="text-xs text-[#666666] py-4">
                Nenhuma solicitação registrada no período selecionado.
              </p>
            ) : (
              <ul className="divide-y divide-[#141414]/8 text-xs">
                {topRequestedProducts.map((item) => (
                  <li key={item.name} className="py-2 flex items-center justify-between gap-2">
                    <span className="truncate text-[#141414]">{item.name}</span>
                    <span className="font-mono-tabular font-semibold text-[#96743B]">
                      {item.count}x
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white border border-[#141414]/10 rounded-md p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-xl font-semibold text-[#141414]">
                Alertas de Estoque Baixo
              </h2>
              <AlertTriangle className="w-4 h-4 text-[#96743B]" />
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-[#666666] py-2">
                Nenhum item de pronta entrega abaixo do estoque mínimo.
              </p>
            ) : (
              <ul className="divide-y divide-[#141414]/8 text-xs">
                {lowStockProducts.map((p) => (
                  <li key={p.id} className="py-2 flex items-center justify-between">
                    <span className="truncate">{p.name}</span>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('stock')}
                      className="text-[#96743B] hover:underline shrink-0"
                    >
                      Ajustar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white border border-[#141414]/10 rounded-md p-6">
        <h2 className="font-display text-xl font-semibold text-[#141414] mb-3">
          Atividades Recentes
        </h2>
        {activities.length === 0 ? (
          <p className="text-xs text-[#666666]">
            Nenhuma atividade registrada nesta sessão local ainda.
          </p>
        ) : (
          <div className="divide-y divide-[#141414]/8 text-xs">
            {activities.slice(0, 8).map((act) => (
              <div key={act.id} className="py-2.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="font-semibold text-[#141414]">{act.module}</span>
                  <span className="mx-1.5 text-[#666666]">·</span>
                  <span className="text-[#141414]">{act.action}</span>
                  <span className="mx-1.5 text-[#666666]">—</span>
                  <span className="text-[#666666]">{act.detail}</span>
                </div>
                <span className="font-mono-tabular text-[11px] text-[#666666] shrink-0">
                  {formatDateTimeBR(act.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
