import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  Info,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { ASSETS, OFFICIAL_PHONE_DISPLAY } from '../config/seedData';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useCartStore } from '../stores/useCartStore';
import { useCatalogStore } from '../stores/useCatalogStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { useToastStore } from '../stores/useToastStore';
import { GoldColor, RingCustomization, RingFinish, RingModel } from '../types';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

const STEPS = [
  '1. Material',
  '2. Modelo',
  '3. Dimensões',
  '4. Acabamento',
  '5. Pedras',
  '6. Gravação',
  '7. Resumo',
];

export const ConfiguratorPage: React.FC = () => {
  const { customizerOptions, products } = useCatalogStore();
  const { published } = useSiteConfigStore();
  const { addItem } = useCartStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const baseSlug = searchParams.get('base');
  const baseProduct = useMemo(
    () => products.find((p) => p.slug === baseSlug),
    [products, baseSlug]
  );

  useDocumentMeta({
    title: `Configurador de Alianças Personalizadas | ${published.brandName}`,
    description:
      'Monte sua aliança de ouro 18K passo a passo escolhendo material, modelo, largura, acabamento, pedras e gravação.',
  });

  const [step, setStep] = useState(0);
  const [config, setConfig] = useState<RingCustomization>({
    material: baseProduct?.goldColor || customizerOptions.materials[0] || 'Ouro Amarelo',
    model: baseProduct?.model || customizerOptions.models[0] || 'Anatômica',
    widthMm: baseProduct?.widthMm || customizerOptions.widthsMm[2] || 5,
    thicknessMm: baseProduct?.thicknessMm || customizerOptions.thicknessesMm[1] || 1.4,
    purchaseType: 'pair',
    sizeOne: 16,
    sizeTwo: 20,
    finish: baseProduct?.finish || customizerOptions.finishes[0] || 'Polido',
    stone: baseProduct?.stoneType || customizerOptions.stones[0] || 'Sem pedras',
    engravingName: '',
    engravingDate: '',
    engravingPhrase: '',
    engravingOne: '',
    engravingTwo: '',
  });
  const [notes, setNotes] = useState('');

  const representativeImage = useMemo(() => {
    const matched = products.find(
      (p) =>
        p.status === 'active' &&
        p.goldColor === config.material &&
        p.images.length > 0
    );
    if (matched) {
      return {
        url: matched.images[0].url,
        exactMatch: matched.model === config.model && matched.finish === config.finish,
        label: matched.name,
      };
    }
    const fallbackByMaterial: Record<GoldColor, string> = {
      'Ouro Amarelo': ASSETS.classicYellow,
      'Ouro Branco': ASSETS.whiteDiamond,
      'Ouro Rosé': ASSETS.roseBrushed,
      Bicolor: ASSETS.atelierCraft,
      Tricolor: ASSETS.atelierCraft,
    };
    return {
      url: fallbackByMaterial[config.material] || ASSETS.classicYellow,
      exactMatch: false,
      label: `Referência visual em ${config.material}`,
    };
  }, [products, config.material, config.model, config.finish]);

  const sizesRange = useMemo(() => {
    const arr: number[] = [];
    for (let s = customizerOptions.minSize; s <= customizerOptions.maxSize; s += 1) {
      arr.push(s);
    }
    return arr;
  }, [customizerOptions.minSize, customizerOptions.maxSize]);

  const waMessage = buildWhatsAppMessage({
    source: 'customizer',
    customization: config,
    notes,
  });
  const waUrl = buildWhatsAppUrl(published.company.whatsappNumber, waMessage);

  const handleAddConfiguredToBag = (goCheckout = false) => {
    addItem({
      id: `custom-${Date.now()}`,
      productName: `Aliança Personalizada (${config.purchaseType === 'pair' ? 'Par' : 'Unidade'}) — ${config.material}`,
      sku: 'PERS-SOB-MEDIDA',
      imageUrl: representativeImage.url,
      quantity: 1,
      price: null,
      priceMode: 'on_request',
      priceUnit: config.purchaseType,
      customization: config,
      notes: notes.trim() || undefined,
    });
    addToast({
      type: 'success',
      title: 'Configuração adicionada à sacola',
      description: `${config.material} · ${config.model} · ${config.widthMm}mm`,
    });
    if (goCheckout) navigate('/orcamento');
  };

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">
      <div className="mb-6 sm:mb-8 border-b border-white/10 pb-5 sm:pb-6">
        <p className="font-engraved text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#C5A059] font-medium">
          Atelier Sob Medida
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F2EB] mt-1">
          Configurador de Alianças Personalizadas
        </h1>
        <p className="text-xs sm:text-sm text-[#9D978C] mt-2 max-w-2xl leading-relaxed">
          Selecione suas preferências em 7 etapas para gerar uma especificação completa e enviar
          diretamente para nossa bancada de ourivesaria.
        </p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6 sm:mb-8 max-w-full">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={`h-8 sm:h-9 px-3.5 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
              step === idx
                ? 'bg-[#C5A059] text-[#0B0B0D] border-[#C5A059] font-semibold'
                : idx < step
                  ? 'bg-[#121216] text-[#E5D5BC] border-[#C5A059]/45'
                  : 'bg-[#121216] text-[#9D978C] border-white/10 hover:text-[#F5F2EB]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Visual Reference Panel */}
        <div className="lg:col-span-5 min-w-0 bg-[#121216] border border-white/10 rounded-lg p-4 sm:p-5 space-y-4 lg:sticky lg:top-28">
          <div className="aspect-[16/10] sm:aspect-[4/3] rounded-md overflow-hidden bg-[#19191F] border border-white/10">
            <SafeImage
              src={representativeImage.url}
              alt={representativeImage.label}
              fallbackTitle={config.material}
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="p-3 bg-[#19191F] rounded border border-white/10 flex items-start gap-2.5 text-xs text-[#9D978C]">
            <Info className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {representativeImage.exactMatch
                ? 'Fotografia de referência compatível com a liga e estilo selecionados.'
                : 'Imagem ilustrativa de referência do catálogo para este material. As especificações técnicas selecionadas abaixo prevalecem na cotação.'}
            </p>
          </div>

          <div className="p-3 border border-dashed border-white/15 rounded flex items-center justify-between gap-2 text-xs text-[#9D978C]">
            <span className="inline-flex items-center gap-2 min-w-0">
              <Box className="w-4 h-4 text-[#C5A059] shrink-0" />
              <span className="truncate">Visualização 3D e Realidade Aumentada</span>
            </span>
            <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#E5D5BC] shrink-0">Em breve</span>
          </div>

          <dl className="grid grid-cols-2 gap-2.5 text-xs pt-2 border-t border-white/10">
            <div>
              <dt className="text-[#9D978C]">Material</dt>
              <dd className="font-medium text-[#F5F2EB]">{config.material}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Modelo</dt>
              <dd className="font-medium text-[#F5F2EB]">{config.model}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Dimensões</dt>
              <dd className="font-medium text-[#F5F2EB] tabular-nums">
                {config.widthMm}mm × {config.thicknessMm}mm
              </dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Acabamento</dt>
              <dd className="font-medium text-[#F5F2EB]">{config.finish}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Pedras</dt>
              <dd className="font-medium text-[#F5F2EB]">{config.stone}</dd>
            </div>
            <div>
              <dt className="text-[#9D978C]">Aros</dt>
              <dd className="font-medium text-[#F5F2EB] tabular-nums">
                {config.purchaseType === 'unit'
                  ? `Aro ${config.sizeOne} (Unid.)`
                  : `${config.sizeOne} e ${config.sizeTwo} (Par)`}
              </dd>
            </div>
          </dl>

          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 bg-[#19191F] border border-[#C5A059]/40 text-[#E5D5BC] text-xs font-medium rounded hover:bg-[#C5A059] hover:text-[#0B0B0D] transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Cotar via WhatsApp {OFFICIAL_PHONE_DISPLAY}</span>
            </a>
          )}
        </div>

        {/* Interactive Step Controls */}
        <div className="lg:col-span-7 min-w-0 bg-[#121216] border border-white/10 rounded-lg p-5 sm:p-8">
          {step === 0 && (
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                Etapa 1 — Escolha o Material e Cor do Ouro
              </h2>
              <p className="text-xs text-[#9D978C] mt-1">
                Opções disponibilizadas pelo atelier em Ouro 18K (750).
              </p>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customizerOptions.materials.map((mat) => (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => setConfig({ ...config, material: mat })}
                    className={`p-4 text-left rounded-md border transition-colors ${
                      config.material === mat
                        ? 'border-[#C5A059] bg-[#C5A059]/12 text-[#F5F2EB]'
                        : 'border-white/12 bg-[#19191F]/60 text-[#F5F2EB] hover:border-[#C5A059]/60'
                    }`}
                  >
                    <p className="text-sm font-semibold">{mat}</p>
                    <p className="text-xs text-[#9D978C] mt-0.5">Liga nobre 18K 750</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                Etapa 2 — Escolha o Modelo e Perfil
              </h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customizerOptions.models.map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => setConfig({ ...config, model: mod as RingModel })}
                    className={`p-4 text-left rounded-md border transition-colors ${
                      config.model === mod
                        ? 'border-[#C5A059] bg-[#C5A059]/12 text-[#F5F2EB]'
                        : 'border-white/12 bg-[#19191F]/60 text-[#F5F2EB] hover:border-[#C5A059]/60'
                    }`}
                  >
                    <p className="text-sm font-semibold">{mod}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                  Etapa 3 — Dimensões e Aros
                </h2>
                <p className="text-xs text-[#9D978C] mt-1">
                  Defina largura, espessura e numeração de cada aliança.{' '}
                  <Link to="/guia-de-medidas" className="underline text-[#C5A059] hover:text-[#E5D5BC]">
                    Abrir guia de medidas
                  </Link>
                </p>
              </div>

              {customizerOptions.allowSingleOrPair && (
                <div>
                  <label className="block text-xs font-medium text-[#E5D5BC] mb-2">
                    Modalidade
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, purchaseType: 'pair' })}
                      className={`py-2.5 px-4 text-xs font-medium rounded border transition-colors ${
                        config.purchaseType === 'pair'
                          ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#F5F2EB]'
                          : 'border-white/15 bg-[#19191F]/60 text-[#9D978C]'
                      }`}
                    >
                      Par de alianças (2 peças)
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, purchaseType: 'unit' })}
                      className={`py-2.5 px-4 text-xs font-medium rounded border transition-colors ${
                        config.purchaseType === 'unit'
                          ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#F5F2EB]'
                          : 'border-white/15 bg-[#19191F]/60 text-[#9D978C]'
                      }`}
                    >
                      Unidade avulsa (1 peça)
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#E5D5BC] mb-2">
                  Largura (mm)
                </label>
                <div className="flex flex-wrap gap-2">
                  {customizerOptions.widthsMm.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setConfig({ ...config, widthMm: w })}
                      className={`px-3.5 py-2 text-xs font-medium rounded border tabular-nums transition-colors ${
                        config.widthMm === w
                          ? 'bg-[#C5A059] text-[#0B0B0D] border-[#C5A059] font-semibold'
                          : 'bg-[#19191F] text-[#F5F2EB] border-white/15 hover:border-[#C5A059]'
                      }`}
                    >
                      {w} mm
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#E5D5BC] mb-2">
                  Espessura (mm)
                </label>
                <div className="flex flex-wrap gap-2">
                  {customizerOptions.thicknessesMm.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setConfig({ ...config, thicknessMm: t })}
                      className={`px-3.5 py-2 text-xs font-medium rounded border tabular-nums transition-colors ${
                        config.thicknessMm === t
                          ? 'bg-[#C5A059] text-[#0B0B0D] border-[#C5A059] font-semibold'
                          : 'bg-[#19191F] text-[#F5F2EB] border-white/15 hover:border-[#C5A059]'
                      }`}
                    >
                      {t} mm
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#E5D5BC] mb-1.5">
                    Aro da 1ª aliança
                  </label>
                  <select
                    value={config.sizeOne}
                    onChange={(e) => setConfig({ ...config, sizeOne: Number(e.target.value) })}
                    className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] rounded px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
                  >
                    {sizesRange.map((s) => (
                      <option key={s} value={s}>Aro {s}</option>
                    ))}
                  </select>
                </div>
                {config.purchaseType === 'pair' && (
                  <div>
                    <label className="block text-xs font-medium text-[#E5D5BC] mb-1.5">
                      Aro da 2ª aliança
                    </label>
                    <select
                      value={config.sizeTwo || 20}
                      onChange={(e) => setConfig({ ...config, sizeTwo: Number(e.target.value) })}
                      className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] rounded px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
                    >
                      {sizesRange.map((s) => (
                        <option key={s} value={s}>Aro {s}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                Etapa 4 — Acabamento Externo
              </h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customizerOptions.finishes.map((fin) => (
                  <button
                    key={fin}
                    type="button"
                    onClick={() => setConfig({ ...config, finish: fin as RingFinish })}
                    className={`p-4 text-left rounded-md border transition-colors ${
                      config.finish === fin
                        ? 'border-[#C5A059] bg-[#C5A059]/12 text-[#F5F2EB]'
                        : 'border-white/12 bg-[#19191F]/60 text-[#F5F2EB] hover:border-[#C5A059]/60'
                    }`}
                  >
                    <p className="text-sm font-semibold">{fin}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                Etapa 5 — Cravação de Pedras
              </h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customizerOptions.stones.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setConfig({ ...config, stone: st })}
                    className={`p-4 text-left rounded-md border transition-colors ${
                      config.stone === st
                        ? 'border-[#C5A059] bg-[#C5A059]/12 text-[#F5F2EB]'
                        : 'border-white/12 bg-[#19191F]/60 text-[#F5F2EB] hover:border-[#C5A059]/60'
                    }`}
                  >
                    <p className="text-sm font-semibold">{st}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                  Etapa 6 — Gravação Interna
                </h2>
                <p className="text-xs text-[#9D978C] mt-1">
                  Limite sugerido de {customizerOptions.engravingMaxChars} caracteres por peça.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-medium text-[#E5D5BC] mb-1">Nome(s)</label>
                  <input
                    type="text"
                    maxLength={customizerOptions.engravingMaxChars}
                    value={config.engravingName || ''}
                    onChange={(e) => setConfig({ ...config, engravingName: e.target.value })}
                    placeholder="Ex: Maria & João"
                    className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#E5D5BC] mb-1">Data especial</label>
                  <input
                    type="text"
                    maxLength={20}
                    value={config.engravingDate || ''}
                    onChange={(e) => setConfig({ ...config, engravingDate: e.target.value })}
                    placeholder="Ex: 12/09/2026"
                    className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
                  />
                </div>
              </div>
              <div className="text-xs">
                <label className="block font-medium text-[#E5D5BC] mb-1">Frase curta (opcional)</label>
                <input
                  type="text"
                  maxLength={customizerOptions.engravingMaxChars}
                  value={config.engravingPhrase || ''}
                  onChange={(e) => setConfig({ ...config, engravingPhrase: e.target.value })}
                  placeholder="Ex: Para sempre"
                  className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                <div>
                  <label className="block font-medium text-[#E5D5BC] mb-1">
                    Texto exato na 1ª aliança
                  </label>
                  <input
                    type="text"
                    maxLength={customizerOptions.engravingMaxChars}
                    value={config.engravingOne || ''}
                    onChange={(e) => setConfig({ ...config, engravingOne: e.target.value })}
                    placeholder="Ex: João 12.09.26"
                    className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
                  />
                </div>
                {config.purchaseType === 'pair' && (
                  <div>
                    <label className="block font-medium text-[#E5D5BC] mb-1">
                      Texto exato na 2ª aliança
                    </label>
                    <input
                      type="text"
                      maxLength={customizerOptions.engravingMaxChars}
                      value={config.engravingTwo || ''}
                      onChange={(e) => setConfig({ ...config, engravingTwo: e.target.value })}
                      placeholder="Ex: Maria 12.09.26"
                      className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-[#C5A059]">
                <CheckCircle2 className="w-5 h-5" />
                <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                  Etapa 7 — Resumo da Personalização
                </h2>
              </div>

              <div className="bg-[#19191F] p-4 rounded-md border border-white/10 text-xs text-[#CFC9BE] space-y-2">
                <p><strong className="text-[#F5F2EB]">Material:</strong> {config.material} (Ouro 18K 750)</p>
                <p><strong className="text-[#F5F2EB]">Modelo:</strong> {config.model}</p>
                <p><strong className="text-[#F5F2EB]">Dimensões:</strong> {config.widthMm} mm de largura × {config.thicknessMm} mm de espessura</p>
                <p><strong className="text-[#F5F2EB]">Modalidade:</strong> {config.purchaseType === 'pair' ? 'Par de alianças' : 'Unidade avulsa'}</p>
                <p>
                  <strong className="text-[#F5F2EB]">Aros:</strong> 1ª aliança aro {config.sizeOne}
                  {config.purchaseType === 'pair' ? ` · 2ª aliança aro ${config.sizeTwo}` : ''}
                </p>
                <p><strong className="text-[#F5F2EB]">Acabamento:</strong> {config.finish} · <strong className="text-[#F5F2EB]">Pedras:</strong> {config.stone}</p>
                {(config.engravingOne || config.engravingTwo || config.engravingName || config.engravingDate) && (
                  <p>
                    <strong className="text-[#F5F2EB]">Gravação:</strong>{' '}
                    {[
                      config.engravingOne && `1ª: ${config.engravingOne}`,
                      config.engravingTwo && `2ª: ${config.engravingTwo}`,
                      config.engravingName && `Nome: ${config.engravingName}`,
                      config.engravingDate && `Data: ${config.engravingDate}`,
                      config.engravingPhrase && `Frase: ${config.engravingPhrase}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#E5D5BC] mb-1">
                  Observações adicionais (opcional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Informe detalhes de cravação, prazo desejado ou dúvidas..."
                  className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] placeholder:text-[#9D978C]/50 rounded px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#E5D5BC] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Enviar no WhatsApp
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleAddConfiguredToBag(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 border border-white/15 text-[#F5F2EB] text-xs font-semibold uppercase tracking-wider rounded hover:border-[#C5A059]/60 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4 text-[#C5A059]" />
                  Adicionar e Solicitar Orçamento
                </button>
              </div>
            </div>
          )}

          {/* Step Navigation Footer */}
          <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-white/15 text-[#F5F2EB] rounded disabled:opacity-35 hover:bg-white/5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Etapa anterior
            </button>
            {step < STEPS.length - 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold uppercase tracking-wider bg-[#C5A059] text-[#0B0B0D] rounded hover:bg-[#E5D5BC]"
              >
                Próxima etapa
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
