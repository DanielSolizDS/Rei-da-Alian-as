import React, { useMemo, useState } from 'react';
import {
  ArrowRightCircle,
  FileDown,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { openPrintableQuoteProposal } from '../../services/pdfProposalService';
import { useAdminStore } from '../../stores/useAdminStore';
import { useCatalogStore } from '../../stores/useCatalogStore';
import { useSiteConfigStore } from '../../stores/useSiteConfigStore';
import { useToastStore } from '../../stores/useToastStore';
import { QuoteRequest, QuoteStatus } from '../../types';
import { formatBRL, formatDateBR, formatDateTimeBR } from '../../utils/formatters';
import { isValidMercadoPagoLink } from '../../utils/validation';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../../utils/whatsapp';

const QUOTE_STATUSES: QuoteStatus[] = [
  'Novo',
  'Em atendimento',
  'Aguardando informações',
  'Orçamento enviado',
  'Em negociação',
  'Aprovado',
  'Recusado',
  'Convertido em pedido',
  'Expirado',
];

export const QuotesCrmModule: React.FC = () => {
  const {
    quotes,
    createQuote,
    updateQuote,
    updateQuoteStatus,
    deleteQuote,
    convertQuoteToOrder,
  } = useAdminStore();
  const { products } = useCatalogStore();
  const { published } = useSiteConfigStore();
  const { addToast } = useToastStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | QuoteStatus>('all');
  const [activeQuote, setActiveQuote] = useState<QuoteRequest | null>(null);
  const [creatingModal, setCreatingModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');

  // Manual quote form state
  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualChannel, setManualChannel] = useState<'manual' | 'externo'>('manual');
  const [manualProductId, setManualProductId] = useState(products[0]?.id || '');
  const [manualNotes, setManualNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotes.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (q) {
        return `${item.id} ${item.customerName} ${item.customerPhone}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [quotes, search, statusFilter]);

  const handleCreateManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim() || !manualPhone.trim()) {
      addToast({ type: 'error', title: 'Informe nome e telefone do cliente.' });
      return;
    }
    const chosen = products.find((p) => p.id === manualProductId);
    const created = createQuote({
      customerName: manualName.trim(),
      customerPhone: manualPhone.trim(),
      items: chosen
        ? [
            {
              id: `qitem-${Date.now()}`,
              productId: chosen.id,
              productName: chosen.name,
              sku: chosen.sku,
              imageUrl: chosen.images[0]?.url || '',
              quantity: 1,
              price: chosen.price,
              priceMode: chosen.priceMode,
              priceUnit: chosen.priceUnit,
            },
          ]
        : [],
      negotiatedValue: chosen?.price ?? null,
      discountValue: 0,
      notes: manualNotes.trim() || undefined,
      status: 'Novo',
      channel: manualChannel,
    });
    setCreatingModal(false);
    setManualName('');
    setManualPhone('');
    setManualNotes('');
    setActiveQuote(created);
    addToast({ type: 'success', title: `Orçamento ${created.id} cadastrado` });
  };

  const handleSaveDetails = () => {
    if (!activeQuote) return;
    if (activeQuote.paymentLinkUrl && !isValidMercadoPagoLink(activeQuote.paymentLinkUrl)) {
      addToast({
        type: 'error',
        title: 'Link do Mercado Pago inválido',
        description: 'Informe uma URL HTTPS oficial (mercadopago.com.br ou mpago.la).',
      });
      return;
    }
    updateQuote(activeQuote);
    addToast({ type: 'success', title: 'Orçamento atualizado' });
  };

  const handleAddHistoryNote = () => {
    if (!activeQuote || !newNote.trim()) return;
    const updated: QuoteRequest = {
      ...activeQuote,
      history: [
        {
          id: `hist-${Date.now()}`,
          date: new Date().toISOString(),
          action: 'Anotação registrada',
          note: newNote.trim(),
          actor: 'Administrador',
        },
        ...activeQuote.history,
      ],
    };
    updateQuote(updated);
    setActiveQuote(updated);
    setNewNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#141414]">
            CRM de Orçamentos
          </h1>
          <p className="text-xs text-[#666666] mt-0.5">
            Registre solicitações recebidas por WhatsApp/outros canais, negocie valores e gere
            propostas em PDF.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreatingModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#141414] text-white rounded hover:bg-[#96743B] whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Registrar / Importar Orçamento
        </button>
      </div>

      <div className="bg-white border border-[#141414]/10 rounded-md p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar código (RDA-...), cliente ou telefone..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#141414]/15 rounded"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | QuoteStatus)}
          className="text-xs border border-[#141414]/15 rounded px-3 py-2 bg-white"
        >
          <option value="all">Todos os status</option>
          {QUOTE_STATUSES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#141414]/10 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8F5EE] text-[#666666] uppercase tracking-wider border-b border-[#141414]/10">
              <tr>
                <th className="py-3 px-4">Referência</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Origem</th>
                <th className="py-3 px-4">Valor Negociado</th>
                <th className="py-3 px-4">Validade</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/8">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#666666]">
                    Nenhum orçamento registrado localmente até o momento.
                  </td>
                </tr>
              ) : (
                filtered.map((q) => (
                  <tr key={q.id} className="hover:bg-[#F8F5EE]/40">
                    <td className="py-3 px-4 font-mono-tabular font-semibold">{q.id}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#141414]">{q.customerName}</p>
                      <p className="text-[11px] text-[#666666]">{q.customerPhone}</p>
                    </td>
                    <td className="py-3 px-4 text-[#666666]">{q.channel}</td>
                    <td className="py-3 px-4 tabular-nums font-medium">
                      {q.negotiatedValue !== null
                        ? formatBRL(Math.max(0, q.negotiatedValue - (q.discountValue || 0)))
                        : 'Sob consulta'}
                    </td>
                    <td className="py-3 px-4 tabular-nums">{formatDateBR(q.validityDate)}</td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-[#96743B]">{q.status}</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveQuote(q)}
                          className="px-2.5 py-1 border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
                        >
                          Gerenciar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(q.id)}
                          aria-label="Excluir orçamento"
                          className="p-1 text-[#666666] hover:text-red-700"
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

      {/* Quote Detail Drawer / Modal */}
      {activeQuote && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#141414]/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#141414]/10 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono-tabular text-[#96743B]">{activeQuote.id}</span>
                <h2 className="font-display text-2xl font-semibold text-[#141414]">
                  {activeQuote.customerName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveQuote(null)}
                className="p-1 text-[#666666]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium mb-1">Status</label>
                  <select
                    value={activeQuote.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as QuoteStatus;
                      updateQuoteStatus(activeQuote.id, nextStatus);
                      setActiveQuote({ ...activeQuote, status: nextStatus });
                    }}
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
                  >
                    {QUOTE_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Valor Negociado (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={activeQuote.negotiatedValue ?? ''}
                    onChange={(e) =>
                      setActiveQuote({
                        ...activeQuote,
                        negotiatedValue: e.target.value ? Number.parseFloat(e.target.value) : null,
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Desconto (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={activeQuote.discountValue}
                    onChange={(e) =>
                      setActiveQuote({
                        ...activeQuote,
                        discountValue: Number.parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-1">Responsável pelo Atendimento</label>
                  <input
                    type="text"
                    value={activeQuote.responsible || ''}
                    onChange={(e) =>
                      setActiveQuote({ ...activeQuote, responsible: e.target.value })
                    }
                    placeholder="Nome do consultor"
                    className="w-full border border-[#141414]/15 rounded px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">
                    Link de Pagamento Mercado Pago (Modo 2 — HTTPS)
                  </label>
                  <input
                    type="url"
                    value={activeQuote.paymentLinkUrl || ''}
                    onChange={(e) =>
                      setActiveQuote({ ...activeQuote, paymentLinkUrl: e.target.value })
                    }
                    placeholder="https://mpago.la/..."
                    className="w-full border border-[#141414]/15 rounded px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Anotações Internas</label>
                <textarea
                  rows={2}
                  value={activeQuote.internalNotes || ''}
                  onChange={(e) =>
                    setActiveQuote({ ...activeQuote, internalNotes: e.target.value })
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleSaveDetails}
                  className="px-4 py-2 bg-[#141414] text-white font-medium rounded hover:bg-[#96743B]"
                >
                  Salvar Alterações
                </button>
                <button
                  type="button"
                  onClick={() => openPrintableQuoteProposal(activeQuote, published)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  Gerar Proposta PDF
                </button>
                {(() => {
                  const waUrl = buildWhatsAppUrl(
                    activeQuote.customerPhone,
                    buildWhatsAppMessage({
                      source: 'admin_proposal',
                      customerName: activeQuote.customerName,
                      quoteId: activeQuote.id,
                      items: activeQuote.items,
                      notes: activeQuote.notes,
                    })
                  );
                  return waUrl ? (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#96743B]" />
                      WhatsApp do Cliente
                    </a>
                  ) : null;
                })()}
                {activeQuote.status !== 'Convertido em pedido' && (
                  <button
                    type="button"
                    onClick={() => {
                      const order = convertQuoteToOrder(activeQuote.id);
                      if (order) {
                        addToast({
                          type: 'success',
                          title: `Convertido no pedido ${order.id}`,
                        });
                        setActiveQuote(null);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#96743B] text-white font-medium rounded hover:bg-[#141414]"
                  >
                    <ArrowRightCircle className="w-3.5 h-3.5" />
                    Converter em Pedido
                  </button>
                )}
              </div>

              {/* History & Contact Log */}
              <div className="pt-4 border-t border-[#141414]/10 space-y-3">
                <p className="font-semibold text-[#141414]">Histórico de Atendimento</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Registrar contato ou observação..."
                    className="flex-1 border border-[#141414]/15 rounded px-3 py-2"
                  />
                  <button
                    type="button"
                    onClick={handleAddHistoryNote}
                    className="px-4 py-2 bg-[#F8F5EE] border border-[#141414]/15 rounded font-medium"
                  >
                    Registrar
                  </button>
                </div>
                <ul className="space-y-2">
                  {activeQuote.history.map((h) => (
                    <li
                      key={h.id}
                      className="p-2.5 rounded bg-[#F8F5EE]/60 border border-[#141414]/8 flex items-start justify-between gap-3"
                    >
                      <div>
                        <span className="font-medium text-[#141414]">{h.action}</span>
                        {h.note && <span className="text-[#666666]"> — {h.note}</span>}
                        <span className="block text-[10px] text-[#666666] mt-0.5">
                          Por: {h.actor}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-[10px] text-[#666666] shrink-0">
                        {formatDateTimeBR(h.date)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Create / Import Quote Modal */}
      {creatingModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#141414]/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateManual}
            className="bg-white rounded-lg max-w-lg w-full p-6 space-y-4 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#141414]/10 pb-3">
              <h2 className="font-display text-2xl font-semibold text-[#141414]">
                Novo Orçamento Local
              </h2>
              <button type="button" onClick={() => setCreatingModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block font-medium mb-1">Origem da Solicitação</label>
              <select
                value={manualChannel}
                onChange={(e) => setManualChannel(e.target.value as 'manual' | 'externo')}
                className="w-full border border-[#141414]/15 rounded px-3 py-2 bg-white"
              >
                <option value="manual">Cadastro manual na loja</option>
                <option value="externo">Importado de WhatsApp / Instagram / Outro canal</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Nome do Cliente *</label>
              <input
                type="text"
                required
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                className="w-full border border-[#141414]/15 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Telefone / WhatsApp *</label>
              <input
                type="text"
                required
                value={manualPhone}
                onChange={(e) => setManualPhone(e.target.value)}
                className="w-full border border-[#141414]/15 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Produto de Referência</label>
              <select
                value={manualProductId}
                onChange={(e) => setManualProductId(e.target.value)}
                className="w-full border border-[#141414]/15 rounded px-3 py-2 bg-white"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Observações</label>
              <textarea
                rows={2}
                value={manualNotes}
                onChange={(e) => setManualNotes(e.target.value)}
                className="w-full border border-[#141414]/15 rounded px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreatingModal(false)}
                className="px-4 py-2 border border-[#141414]/15 rounded"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#141414] text-white font-medium rounded hover:bg-[#96743B]"
              >
                Salvar Orçamento
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={confirmDeleteId !== null}
        title="Excluir orçamento?"
        description="Esta ação remove o registro de orçamento localmente."
        destructive
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) deleteQuote(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
      />
    </div>
  );
};
