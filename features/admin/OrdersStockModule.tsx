import React, { useState } from 'react';
import { AlertTriangle, Check, Link as LinkIcon, PackageCheck, Trash2, Users } from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { createMercadoPagoPreference } from '../../services/apiServices';
import { useAdminStore } from '../../stores/useAdminStore';
import { useCatalogStore } from '../../stores/useCatalogStore';
import { useToastStore } from '../../stores/useToastStore';
import { Order, OrderStatus } from '../../types';
import { formatBRL, formatDateBR, formatDateTimeBR } from '../../utils/formatters';
import { isValidMercadoPagoLink } from '../../utils/validation';

const ORDER_STATUSES: OrderStatus[] = [
  'Aguardando pagamento',
  'Pagamento em análise',
  'Pagamento aprovado',
  'Em produção',
  'Em acabamento',
  'Em preparação',
  'Enviado',
  'Disponível para retirada',
  'Entregue',
  'Cancelado',
  'Reembolsado',
];

export const OrdersModule: React.FC = () => {
  const { orders, upsertOrder, updateOrderStatus, deleteOrder, authToken } = useAdminStore();
  const { addToast } = useToastStore();
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [linkInput, setLinkInput] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSaveLink = (order: Order) => {
    if (!isValidMercadoPagoLink(linkInput)) {
      addToast({
        type: 'error',
        title: 'URL do Mercado Pago inválida',
        description: 'Utilize apenas links HTTPS oficiais (mercadopago.com.br ou mpago.la).',
      });
      return;
    }
    upsertOrder({
      ...order,
      paymentMode: 'payment_link',
      paymentLinkUrl: linkInput.trim(),
      paymentStatusLabel: 'Link enviado (aguardando confirmação manual ou webhook)',
    });
    setEditingOrder(null);
    setLinkInput('');
    addToast({ type: 'success', title: 'Link de pagamento associado ao pedido' });
  };

  const handleCreateCheckoutPro = async (order: Order) => {
    try {
      const res = await createMercadoPagoPreference(order.id, authToken);
      upsertOrder({
        ...order,
        paymentMode: 'checkout_pro',
        mercadoPagoPreferenceId: res.preferenceId,
        paymentLinkUrl: res.initPoint,
        paymentStatusLabel: 'Preferência Checkout Pro criada',
      });
      addToast({ type: 'success', title: 'Preferência Checkout Pro gerada' });
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Checkout Pro indisponível',
        description: err instanceof Error ? err.message : 'Configure o token no servidor.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#141414]">
          Gerenciamento de Pedidos
        </h1>
        <p className="text-xs text-[#666666] mt-0.5">
          Nenhum pedido fictício é misturado aos pedidos reais. Abrir um link de pagamento nunca
          aprova o pedido automaticamente sem confirmação.
        </p>
      </div>

      <div className="bg-white border border-[#141414]/10 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8F5EE] text-[#666666] uppercase tracking-wider border-b border-[#141414]/10">
              <tr>
                <th className="py-3 px-4">Pedido</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Pagamento</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/8">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#666666]">
                    Nenhum pedido cadastrado ainda. Converta um orçamento aprovado para iniciar um
                    pedido.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#F8F5EE]/40">
                    <td className="py-3 px-4">
                      <span className="font-mono-tabular font-semibold block">{order.id}</span>
                      {order.quoteId && (
                        <span className="text-[10px] text-[#666666]">Orig: {order.quoteId}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium">{order.customerName}</p>
                      <p className="text-[11px] text-[#666666]">{order.customerPhone}</p>
                    </td>
                    <td className="py-3 px-4 tabular-nums font-medium">
                      {order.totalValue !== null ? formatBRL(order.totalValue) : 'A definir'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="block text-[#141414]">{order.paymentMode}</span>
                      {order.paymentLinkUrl && (
                        <a
                          href={order.paymentLinkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-[#96743B] underline"
                        >
                          Abrir link MP
                        </a>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="border border-[#141414]/15 rounded px-2 py-1 text-xs bg-white"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingOrder(order);
                            setLinkInput(order.paymentLinkUrl || '');
                          }}
                          title="Associar Link Mercado Pago"
                          className="p-1.5 border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
                        >
                          <LinkIcon className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCreateCheckoutPro(order)}
                          className="px-2 py-1 border border-[#141414]/15 rounded hover:bg-[#F8F5EE] text-[11px]"
                        >
                          Checkout Pro
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(order.id)}
                          className="p-1.5 text-[#666666] hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-[#141414]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
            <h2 className="font-display text-2xl font-semibold">
              Link Mercado Pago — {editingOrder.id}
            </h2>
            <p className="text-[#666666]">
              Modo 2: Cole um link legítimo gerado na sua conta do Mercado Pago (HTTPS).
            </p>
            <input
              type="url"
              value={linkInput}
              onChange={(e) => setLinkInput(e.target.value)}
              placeholder="https://mpago.la/..."
              className="w-full border border-[#141414]/15 rounded px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="px-4 py-2 border border-[#141414]/15 rounded"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleSaveLink(editingOrder)}
                className="px-4 py-2 bg-[#141414] text-white rounded hover:bg-[#96743B]"
              >
                Salvar Link
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmDeleteId !== null}
        title="Excluir pedido?"
        description="Esta ação apaga o registro local do pedido."
        destructive
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) deleteOrder(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
      />
    </div>
  );
};

export const StockModule: React.FC = () => {
  const { products, upsertProduct } = useCatalogStore();
  const { stockMovements, recordStockMovement } = useAdminStore();
  const { addToast } = useToastStore();

  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [movType, setMovType] = useState<'entrada' | 'saida'>('entrada');
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState('');

  const handleMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find((p) => p.id === selectedProductId);
    if (!product) return;
    const variant = product.variants[0];
    if (!variant) {
      addToast({ type: 'error', title: 'Produto não possui variante cadastrada.' });
      return;
    }

    const delta = movType === 'entrada' ? qty : -qty;
    const nextStock = variant.stock + delta;
    if (nextStock < 0) {
      addToast({
        type: 'error',
        title: 'Estoque negativo bloqueado',
        description: `Estoque atual (${variant.stock}) insuficiente para saída de ${qty}.`,
      });
      return;
    }

    const updatedVariants = product.variants.map((v, idx) =>
      idx === 0 ? { ...v, stock: nextStock } : v
    );
    upsertProduct({ ...product, variants: updatedVariants });
    recordStockMovement({
      productId: product.id,
      productName: product.name,
      variantId: variant.id,
      variantLabel: variant.label,
      type: movType,
      quantity: qty,
      reason: reason.trim() || 'Ajuste manual no painel',
    });
    setReason('');
    addToast({ type: 'success', title: 'Movimentação registrada' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#141414]">
          Controle de Estoque e Produção
        </h1>
        <p className="text-xs text-[#666666] mt-0.5">
          Diferencie peças de pronta entrega e fabricação sob encomenda. Estoque negativo é bloqueado
          por segurança.
        </p>
      </div>

      <form
        onSubmit={handleMovement}
        className="bg-white border border-[#141414]/10 rounded-md p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
      >
        <div className="sm:col-span-2">
          <label className="block font-medium mb-1">Produto</label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.sku} — {p.name} (Atual: {p.variants[0]?.stock ?? 0})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Tipo</label>
          <select
            value={movType}
            onChange={(e) => setMovType(e.target.value as 'entrada' | 'saida')}
            className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
          >
            <option value="entrada">Entrada (+)</option>
            <option value="saida">Saída (-)</option>
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Quantidade</label>
          <input
            type="number"
            min="1"
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number.parseInt(e.target.value, 10) || 1))}
            className="w-full border border-[#141414]/15 rounded px-2.5 py-2 tabular-nums"
          />
        </div>
        <button
          type="submit"
          className="py-2 px-4 bg-[#141414] text-white font-medium rounded hover:bg-[#96743B]"
        >
          Registrar Movimento
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#141414]/10 rounded-md overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#141414]/10 flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-[#96743B]" />
            <h2 className="font-display text-xl font-semibold">Posição Atual por Modelo</h2>
          </div>
          <div className="divide-y divide-[#141414]/8 text-xs max-h-96 overflow-y-auto">
            {products.map((p) => {
              const v = p.variants[0];
              const low = !p.madeToOrder && v && v.stock <= v.minStock;
              return (
                <div key={p.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-[#141414] truncate">{p.name}</p>
                    <p className="text-[11px] text-[#666666]">
                      {p.madeToOrder ? `Sob encomenda (${p.productionDays}d)` : 'Pronta entrega'}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono-tabular font-semibold">
                      {v?.stock ?? 0} unid.
                    </span>
                    {low && (
                      <span className="flex items-center gap-1 text-[10px] text-amber-700">
                        <AlertTriangle className="w-3 h-3" /> Baixo
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#141414]/10 rounded-md overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#141414]/10">
            <h2 className="font-display text-xl font-semibold">Últimas Movimentações</h2>
          </div>
          <div className="divide-y divide-[#141414]/8 text-xs max-h-96 overflow-y-auto">
            {stockMovements.length === 0 ? (
              <p className="p-6 text-center text-[#666666]">
                Nenhuma movimentação manual registrada.
              </p>
            ) : (
              stockMovements.map((m) => (
                <div key={m.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{m.productName}</p>
                    <p className="text-[11px] text-[#666666]">{m.reason}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`font-mono-tabular font-semibold ${
                        m.type === 'entrada' ? 'text-green-700' : 'text-red-700'
                      }`}
                    >
                      {m.type === 'entrada' ? '+' : '-'}{m.quantity}
                    </span>
                    <span className="block text-[10px] text-[#666666]">
                      {formatDateTimeBR(m.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CustomersModule: React.FC = () => {
  const { customers, deleteCustomer } = useAdminStore();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#141414]">
            Base Local de Clientes
          </h1>
          <p className="text-xs text-[#666666] mt-0.5">
            Armazenamento minimizado (LGPD). Permite exclusão individual de registros a qualquer
            momento.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#96743B]">
          <Users className="w-4 h-4" />
          {customers.length} registros locais
        </span>
      </div>

      <div className="bg-white border border-[#141414]/10 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8F5EE] text-[#666666] uppercase tracking-wider border-b border-[#141414]/10">
              <tr>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Telefone / WhatsApp</th>
                <th className="py-3 px-4">E-mail / Cidade</th>
                <th className="py-3 px-4">Cadastro</th>
                <th className="py-3 px-4 text-right">Privacidade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/8">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#666666]">
                    Nenhum cliente cadastrado localmente ainda.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8F5EE]/40">
                    <td className="py-3 px-4 font-medium">{c.name}</td>
                    <td className="py-3 px-4 font-mono-tabular">{c.phone}</td>
                    <td className="py-3 px-4 text-[#666666]">
                      {[c.email, c.city].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="py-3 px-4 tabular-nums">{formatDateBR(c.createdAt)}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(c.id)}
                        className="inline-flex items-center gap-1 text-red-700 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Excluir dados
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={confirmDeleteId !== null}
        title="Excluir dados do cliente?"
        description="Esta ação remove os dados pessoais do cliente armazenados localmente neste navegador."
        destructive
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) deleteCustomer(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
      />
    </div>
  );
};
