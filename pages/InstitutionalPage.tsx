import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import {
  OFFICIAL_INSTAGRAM_HANDLE,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_PHONE_DISPLAY,
} from '../config/seedData';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useCatalogStore } from '../stores/useCatalogStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { sanitizeExternalUrl } from '../utils/validation';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export const CollectionsPage: React.FC = () => {
  const { collections } = useCatalogStore();
  const { published } = useSiteConfigStore();

  useDocumentMeta({
    title: `Coleções Especiais | ${published.brandName}`,
    description: 'Conheça todas as coleções exclusivas de alianças em ouro 18K.',
  });

  const visible = [...collections].filter((c) => c.visible).sort((a, b) => a.order - b.order);

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">
      <div className="border-b border-white/10 pb-6 sm:pb-8 mb-6 sm:mb-10">
        <p className="font-engraved text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#C5A059] font-medium">
          Curadoria Editorial
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F2EB] mt-1">
          Coleções Especiais
        </h1>
        <p className="text-xs sm:text-sm text-[#9D978C] mt-2 max-w-2xl leading-relaxed">
          Linhas autorais em Ouro 18K 750 selecionadas por proporção, textura e acabamento.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
        {visible.map((col) => (
          <Link
            key={col.id}
            to={`/catalogo?colecao=${encodeURIComponent(col.slug)}`}
            className="group bg-[#121216] border border-white/10 rounded-lg overflow-hidden grid grid-cols-1 sm:grid-cols-2 items-stretch hover:border-[#C5A059]/60 transition-colors"
          >
            <div className="aspect-[16/10] sm:aspect-auto sm:min-h-[210px] bg-[#19191F] overflow-hidden">
              <SafeImage
                src={col.imageUrl}
                alt={col.name}
                fallbackTitle={col.name}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="p-5 sm:p-6 flex flex-col justify-center">
              <p className="font-engraved text-[10px] uppercase tracking-[0.16em] text-[#C5A059]">
                {col.subtitle}
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#F5F2EB] mt-1">{col.name}</h2>
              <p className="text-xs text-[#9D978C] mt-2 leading-relaxed">{col.description}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#E5D5BC] group-hover:text-[#C5A059]">
                Ver modelos e valores
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { published } = useSiteConfigStore();
  useDocumentMeta({
    title: `Sobre Nós | ${published.brandName}`,
    description: published.institutional.historyText,
  });

  return (
    <div className="w-full min-w-0 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12 space-y-8 sm:space-y-12">
      <div className="border-b border-white/10 pb-6 sm:pb-8">
        <p className="font-engraved text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#C5A059] font-medium">
          Nossa Essência
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F2EB] mt-1">
          {published.institutional.historyTitle}
        </h1>
        <p className="text-sm sm:text-base text-[#9D978C] mt-3 sm:mt-4 leading-relaxed">
          {published.institutional.historyText}
        </p>
      </div>

      <div className="aspect-[16/10] sm:aspect-[16/9] rounded-lg overflow-hidden bg-[#121216] border border-white/10">
        <SafeImage
          src={published.institutional.atelierImageUrl}
          alt="Atelier de ourivesaria Rei das Alianças"
          className="w-full h-full object-cover object-center"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-[#121216] p-5 sm:p-6 rounded-lg border border-white/10">
          <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
            Qualidade dos Materiais
          </h2>
          <p className="text-xs sm:text-sm text-[#9D978C] mt-2 leading-relaxed">
            {published.institutional.materialsQuality}
          </p>
        </div>
        <div className="bg-[#121216] p-5 sm:p-6 rounded-lg border border-white/10">
          <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
            Processo de Fabricação
          </h2>
          <p className="text-xs sm:text-sm text-[#9D978C] mt-2 leading-relaxed">
            {published.institutional.manufacturingProcess}
          </p>
        </div>
        <div className="bg-[#121216] p-5 sm:p-6 rounded-lg border border-white/10">
          <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
            Cuidados com as Joias
          </h2>
          <p className="text-xs sm:text-sm text-[#9D978C] mt-2 leading-relaxed">
            {published.institutional.jewelryCareText}
          </p>
        </div>
        <div className="bg-[#121216] p-5 sm:p-6 rounded-lg border border-white/10">
          <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
            Garantia &amp; Certificação
          </h2>
          <p className="text-xs sm:text-sm text-[#9D978C] mt-2 leading-relaxed">
            {published.institutional.warrantyAndCertificationText}
          </p>
        </div>
      </div>

      <div className="bg-[#121216] p-5 sm:p-8 rounded-lg border border-white/10">
        <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
          {published.institutional.differentialsTitle}
        </h2>
        <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-[#9D978C]">
          {published.institutional.differentials.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-[#C5A059]">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export const SupportPage: React.FC = () => {
  const { published } = useSiteConfigStore();
  useDocumentMeta({
    title: `Atendimento | ${published.brandName}`,
    description: 'Canais oficiais de atendimento e solicitação de orçamento.',
  });

  const waUrl = buildWhatsAppUrl(
    published.company.whatsappNumber,
    buildWhatsAppMessage({ source: 'float' })
  );
  const instagramHref =
    sanitizeExternalUrl(published.company.instagramUrl) || OFFICIAL_INSTAGRAM_URL;
  const instagramHandle = published.company.instagramHandle || OFFICIAL_INSTAGRAM_HANDLE;

  return (
    <div className="w-full min-w-0 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12 space-y-6 sm:space-y-8">
      <div className="border-b border-white/10 pb-5 sm:pb-6">
        <p className="font-engraved text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#C5A059] font-medium">
          Atendimento Consultivo
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F2EB] mt-1">
          Fale com Nossa Equipe
        </h1>
        <p className="text-xs sm:text-sm text-[#9D978C] mt-2 leading-relaxed">
          {published.institutional.customerServiceText}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        <div className="bg-[#121216] p-5 sm:p-6 rounded-lg border border-white/10 space-y-3 text-sm">
          <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">Informações Comerciais</h2>
          <p className="text-xs text-[#9D978C]">
            <strong className="text-[#E5D5BC]">Horário:</strong> {published.company.businessHours}
          </p>
          <p className="text-xs text-[#9D978C]">
            <strong className="text-[#E5D5BC]">WhatsApp Direto:</strong>{' '}
            <span className="font-mono-tabular text-[#F5F2EB]">
              {published.company.phone || OFFICIAL_PHONE_DISPLAY}
            </span>
          </p>
          {instagramHref && (
            <p className="text-xs text-[#9D978C]">
              <strong className="text-[#E5D5BC]">Instagram:</strong>{' '}
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C5A059] hover:underline"
              >
                {instagramHandle}
              </a>
            </p>
          )}
          {published.company.email && (
            <p className="text-xs text-[#9D978C]">
              <strong className="text-[#E5D5BC]">E-mail:</strong> {published.company.email}
            </p>
          )}
          {published.company.address && (
            <p className="text-xs text-[#9D978C]">
              <strong className="text-[#E5D5BC]">Endereço:</strong> {published.company.address}
            </p>
          )}
        </div>

        <div className="bg-[#121216] p-5 sm:p-6 rounded-lg border border-white/10 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Orçamento Direto
            </h2>
            <p className="text-xs text-[#9D978C] mt-2 leading-relaxed">
              Solicite sua cotação diretamente pelo WhatsApp oficial {OFFICIAL_PHONE_DISPLAY} ou
              envie os modelos pela sacola do catálogo.
            </p>
          </div>
          <div className="space-y-2.5">
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#E5D5BC] transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                Chamar no WhatsApp ({OFFICIAL_PHONE_DISPLAY})
              </a>
            ) : (
              <p className="text-xs text-[#C5A059]">
                WhatsApp comercial ainda não configurado nas configurações da loja.
              </p>
            )}
            <Link
              to="/orcamento"
              className="w-full h-10 inline-flex items-center justify-center px-4 border border-white/15 text-[#F5F2EB] text-xs font-medium rounded hover:bg-white/5"
            >
              Ir para formulário de orçamento
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

interface LegalPageProps {
  type: 'privacy' | 'terms' | 'exchange';
}

export const LegalPage: React.FC<LegalPageProps> = ({ type }) => {
  const { published } = useSiteConfigStore();
  const title =
    type === 'privacy'
      ? 'Política de Privacidade'
      : type === 'terms'
        ? 'Termos de Uso'
        : 'Política de Troca e Devolução';
  const content =
    type === 'privacy'
      ? published.company.privacyPolicy
      : type === 'terms'
        ? published.company.termsOfUse
        : published.company.exchangePolicy;

  useDocumentMeta({
    title: `${title} | ${published.brandName}`,
    description: `${title} — ${published.brandName}`,
  });

  return (
    <div className="w-full min-w-0 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F2EB] pb-5 sm:pb-6 border-b border-white/10">
        {title}
      </h1>
      <div className="mt-6 bg-[#121216] p-5 sm:p-8 rounded-lg border border-white/10 text-xs sm:text-sm text-[#CFC9BE] leading-relaxed whitespace-pre-line">
        {content}
      </div>
    </div>
  );
};
