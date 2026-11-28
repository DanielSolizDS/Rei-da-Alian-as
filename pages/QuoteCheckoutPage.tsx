import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Info, MessageCircle, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { OFFICIAL_PHONE_DISPLAY } from '../config/seedData';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useAdminStore } from '../stores/useAdminStore';
import { useCartStore } from '../stores/useCartStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { useToastStore } from '../stores/useToastStore';
import { QuoteRequest } from '../types';
import { formatBRL } from '../utils/formatters';
import { QuoteCheckoutFormValues, quoteCheckoutSchema } from '../utils/validation';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export const QuoteCheckoutPage: React.FC = () => {
  const { items, clearBag, removeItem } = useCartStore();
  const { createQuote } = useAdminStore();
  const { published } = useSiteConfigStore();
  const { addToast } = useToastStore();

  const [createdQuote, setCreatedQuote] = useState<QuoteRequest | null>(null);

  useDocumentMeta({
    title: `Solicitar Orçamento | ${published.brandName}`,
    description: 'Envie os modelos selecionados para receber cotação personalizada e condições da joalheria.',
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<QuoteCheckoutFormValues>({
    resolver: zodResolver(quoteCheckoutSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      customerCity: '',
      weddingDate: '',
      notes: '',
      lgpdConsent: false,
    },
  });

  const knownSubtotal = items
    .filter((i) => i.priceMode !== 'on_request' && i.price !== null)
    .reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);

  const onSubmit = (values: QuoteCheckoutFormValues) => {
    if (items.length === 0) {
      addToast({ type: 'error', title: 'Adicione ao menos um modelo na sacola.' });
      return;
    }

    const quote = createQuote({
      customerName: values.customerName,
      customerPhone: values.customerPhone,
      customerEmail: values.customerEmail || undefined,
      customerCity: values.customerCity || undefined,
      weddingDate: values.weddingDate || undefined,
      items: [...items],
      negotiatedValue: knownSubtotal > 0 ? knownSubtotal : null,
      discountValue: 0,
      notes: values.notes || undefined,
      status: 'Novo',
      channel: 'site_sacola',
      whatsappPreparedAt: new Date().toISOString(),
    });

    setCreatedQuote(quote);
    clearBag();
    addToast({
      type: 'success',
      title: `Orçamento ${quote.id} preparado`,
      description: 'Confirme o envio pelo WhatsApp para concluir o atendimento.',
    });
  };

  if (createdQuote) {
    const waMsg = buildWhatsAppMessage({
      source: 'bag',
      customerName: createdQuote.customerName,
      quoteId: createdQuote.id,
      items: createdQuote.items,
      notes: createdQuote.notes,
    });
    const waUrl = buildWhatsAppUrl(published.company.whatsappNumber, waMsg);

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-[#121216] border border-white/10 rounded-lg p-8 space-y-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#C5A059] shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#C5A059] font-semibold">
                Solicitação Registrada
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#F5F2EB] mt-1">
                Referência {createdQuote.id}
              </h1>
            </div>
          </div>

          <div className="p-4 rounded bg-[#19191F] border border-[#C5A059]/35 text-xs text-[#CFC9BE] leading-relaxed flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#F5F2EB]">Importante:</strong> Seu orçamento foi{' '}
              <strong className="text-[#F5F2EB]">preparado</strong> neste navegador e ainda{' '}
              <strong className="text-[#F5F2EB]">não foi enviado automaticamente</strong> para a loja.
              Para que nossa equipe receba sua solicitação no número {OFFICIAL_PHONE_DISPLAY}, clique
              no botão abaixo e confirme o envio no WhatsApp.
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 text-xs space-y-2 text-[#9D978C]">
            <p><strong className="text-[#F5F2EB]">Cliente:</strong> {createdQuote.customerName}</p>
            <p><strong className="text-[#F5F2EB]">Telefone / WhatsApp:</strong> {createdQuote.customerPhone}</p>
            <p><strong className="text-[#F5F2EB]">Itens incluídos:</strong> {createdQuote.items.length}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#E5D5BC] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar no WhatsApp ({OFFICIAL_PHONE_DISPLAY})
              </a>
            ) : (
              <div className="flex-1 p-3 rounded border border-white/15 text-xs text-[#9D978C]">
                Número de WhatsApp comercial ainda não configurado pelo administrador. O código{' '}
                <strong className="font-mono-tabular text-[#F5F2EB]">{createdQuote.id}</strong> ficou
                salvo no histórico local.
              </div>
            )}
            <Link
              to="/catalogo"
              className="inline-flex items-center justify-center py-3.5 px-5 border border-white/15 text-[#F5F2EB] text-xs font-medium rounded hover:bg-white/5"
            >
              Voltar ao catálogo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">
      <div className="border-b border-white/10 pb-5 sm:pb-6 mb-6 sm:mb-8">
        <p className="font-engraved text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#C5A059] font-medium">
          Atendimento Consultivo
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F2EB] mt-1">
          Finalizar Solicitação de Orçamento
        </h1>
        <p className="text-xs sm:text-sm text-[#9D978C] mt-2 leading-relaxed">
          Preencha seus dados de contato para gerar o código da cotação e encaminhar diretamente para
          o WhatsApp {OFFICIAL_PHONE_DISPLAY}.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-[#121216] border border-white/10 rounded-lg p-8 sm:p-12 text-center">
          <ShoppingBag className="w-10 h-10 text-[#C5A059] mx-auto mb-3" />
          <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
            Sua sacola de orçamento está vazia
          </h2>
          <p className="text-xs text-[#9D978C] mt-2 max-w-md mx-auto">
            Escolha alianças no catálogo ou personalize um par sob medida antes de solicitar sua
            cotação.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/catalogo"
              className="px-5 py-2.5 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#E5D5BC]"
            >
              Ver catálogo
            </Link>
            <Link
              to="/personalizar"
              className="px-5 py-2.5 border border-white/15 text-[#F5F2EB] text-xs font-medium rounded hover:bg-white/5"
            >
              Personalizar aliança
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="lg:col-span-7 min-w-0 bg-[#121216] border border-white/10 rounded-lg p-5 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Seus Dados para Contato
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-medium text-[#E5D5BC] mb-1">
                  Nome completo <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  {...register('customerName')}
                  placeholder="Seu nome"
                  className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2.5 text-sm focus:border-[#C5A059] focus:outline-none"
                />
                {errors.customerName && (
                  <p className="text-red-400 mt-1">{errors.customerName.message}</p>
                )}
              </div>
              <div>
                <label className="block font-medium text-[#E5D5BC] mb-1">
                  Telefone ou WhatsApp <span className="text-red-400">*</span>
                </label>
                <input
                  type="tel"
                  {...register('customerPhone')}
                  placeholder="(11) 99999-9999"
                  className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2.5 text-sm focus:border-[#C5A059] focus:outline-none"
                />
                {errors.customerPhone && (
                  <p className="text-red-400 mt-1">{errors.customerPhone.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-medium text-[#E5D5BC] mb-1">E-mail (opcional)</label>
                <input
                  type="email"
                  {...register('customerEmail')}
                  placeholder="voce@exemplo.com"
                  className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2.5 text-sm focus:border-[#C5A059] focus:outline-none"
                />
                {errors.customerEmail && (
                  <p className="text-red-400 mt-1">{errors.customerEmail.message}</p>
                )}
              </div>
              <div>
                <label className="block font-medium text-[#E5D5BC] mb-1">Cidade (opcional)</label>
                <input
                  type="text"
                  {...register('customerCity')}
                  placeholder="Cidade / UF"
                  className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2.5 text-sm focus:border-[#C5A059] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-[#E5D5BC] mb-1">
                  Data do casamento (opcional)
                </label>
                <input
                  type="date"
                  {...register('weddingDate')}
                  className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] rounded px-3 py-2.5 text-sm focus:border-[#C5A059] focus:outline-none"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-medium text-[#E5D5BC] mb-1">
                Observações adicionais (opcional)
              </label>
              <textarea
                rows={3}
                {...register('notes')}
                placeholder="Dúvidas sobre medidas, prazos ou gravações..."
                className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </div>

            <div className="p-4 rounded bg-[#19191F] border border-white/10 space-y-2">
              <div className="flex items-start gap-2 text-xs text-[#9D978C]">
                <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                <p>
                  Solicitamos apenas os dados necessários para identificar e responder ao seu
                  orçamento. Os dados ficam salvos localmente no navegador nesta versão.
                </p>
              </div>
              <label className="flex items-start gap-2 text-xs text-[#F5F2EB] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  {...register('lgpdConsent')}
                  className="mt-0.5 accent-[#C5A059]"
                />
                <span>
                  Concordo com o tratamento dos dados informados para elaboração deste orçamento,
                  conforme a{' '}
                  <Link to="/politica-de-privacidade" className="underline text-[#C5A059] hover:text-[#E5D5BC]">
                    Política de Privacidade
                  </Link>
                  .
                </span>
              </label>
              {errors.lgpdConsent && (
                <p className="text-xs text-red-400">{errors.lgpdConsent.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold uppercase tracking-[0.14em] rounded hover:bg-[#E5D5BC] transition-colors disabled:opacity-50"
            >
              Gerar Código de Orçamento e Preparar WhatsApp
            </button>
          </form>

          {/* Items Review */}
          <aside className="lg:col-span-5 bg-[#121216] border border-white/10 rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Itens Selecionados ({items.length})
            </h2>
            <div className="divide-y divide-white/10">
              {items.map((item) => (
                <div key={item.id} className="py-3.5 flex gap-3">
                  <div className="w-16 h-16 rounded overflow-hidden bg-[#19191F] border border-white/10 shrink-0">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 text-xs">
                    <p className="font-medium text-[#F5F2EB]">{item.productName}</p>
                    <p className="font-mono-tabular text-[#9D978C] mt-0.5">
                      {item.sku} · Qtd: {item.quantity}
                    </p>
                    {item.customization?.sizeOne && (
                      <p className="text-[#9D978C] mt-0.5">
                        Aros: {item.customization.sizeOne}
                        {item.customization.sizeTwo ? ` e ${item.customization.sizeTwo}` : ''}
                      </p>
                    )}
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-semibold text-[#E5D5BC] tabular-nums">
                        {item.priceMode === 'on_request' || item.price === null
                          ? 'Sob consulta'
                          : formatBRL(item.price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-[11px] text-red-400 hover:underline"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {knownSubtotal > 0 && (
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-sm">
                <span className="text-[#9D978C]">Subtotal estimado</span>
                <span className="font-semibold text-[#E5D5BC] tabular-nums">
                  {formatBRL(knownSubtotal)}
                </span>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
