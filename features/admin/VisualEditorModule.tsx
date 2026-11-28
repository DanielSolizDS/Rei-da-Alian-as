import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Monitor,
  Moon,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Trash2,
} from 'lucide-react';
import { DEFAULT_MOTION_SETTINGS } from '../../config/seedData';
import { createPublicCatalogExport, downloadJsonFile } from '../../services/backupService';
import { useCatalogStore } from '../../stores/useCatalogStore';
import { useSiteConfigStore } from '../../stores/useSiteConfigStore';
import { useToastStore } from '../../stores/useToastStore';
import {
  AnimationIntensity,
  GoldColor,
  RingFinish,
  RingMetalPreset,
  RingModel,
} from '../../types';
import { slugify } from '../../utils/formatters';

export const VisualEditorModule: React.FC<{ initialSubTab?: 'visual' | 'banners' }> = ({
  initialSubTab = 'visual',
}) => {
  const {
    draft,
    history,
    hasUnpublishedDraft,
    updateDraft,
    saveDraftOnly,
    publishDraft,
    restoreVersion,
    discardDraft,
  } = useSiteConfigStore();
  const { addToast } = useToastStore();

  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [sectionTab, setSectionTab] = useState<
    'marca' | 'hero' | 'animacoes' | 'secoes' | 'institucional' | 'faq'
  >(initialSubTab === 'banners' ? 'hero' : 'marca');
  const draftMotion = { ...DEFAULT_MOTION_SETTINGS, ...(draft.motion || {}) };

  const moveSection = (index: number, direction: -1 | 1) => {
    const sorted = [...draft.homeSections].sort((a, b) => a.order - b.order);
    const target = index + direction;
    if (target < 0 || target >= sorted.length) return;
    const temp = sorted[index];
    sorted[index] = sorted[target];
    sorted[target] = temp;
    const reordered = sorted.map((s, idx) => ({ ...s, order: idx + 1 }));
    updateDraft((prev) => ({ ...prev, homeSections: reordered }));
  };

  const previewWidthClass =
    previewDevice === 'mobile'
      ? 'max-w-[390px]'
      : previewDevice === 'tablet'
        ? 'max-w-[768px]'
        : 'w-full';

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#141414]">
            Editor Visual & Banners da Vitrine
          </h1>
          <p className="text-xs text-[#666666] mt-0.5">
            A publicação local reflete imediatamente na vitrine deste navegador/origem e não
            sincroniza automaticamente para outros dispositivos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const pub = createPublicCatalogExport();
              downloadJsonFile(
                `catalogo-publico-rda-${new Date().toISOString().slice(0, 10)}.json`,
                pub
              );
              addToast({
                type: 'success',
                title: 'Conteúdo público exportado',
                description: 'Custos internos e dados privados foram excluídos.',
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar Vitrine Pública
          </button>
          <button
            type="button"
            onClick={() => {
              saveDraftOnly();
              addToast({ type: 'info', title: 'Rascunho salvo localmente' });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
          >
            <Save className="w-3.5 h-3.5" />
            Salvar Rascunho
          </button>
          {hasUnpublishedDraft && (
            <button
              type="button"
              onClick={() => {
                discardDraft();
                addToast({ type: 'info', title: 'Rascunho descartado' });
              }}
              className="px-3 py-2 text-xs border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
            >
              Descartar
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              publishDraft();
              addToast({ type: 'success', title: 'Alterações publicadas localmente na vitrine' });
            }}
            className="px-4 py-2 text-xs font-semibold bg-[#141414] text-white rounded hover:bg-[#96743B]"
          >
            Publicar Localmente
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="xl:col-span-5 bg-white border border-[#141414]/10 rounded-md p-5 space-y-5 text-xs">
          <div className="flex flex-wrap gap-1.5 pb-3 border-b border-[#141414]/10">
            {(
              [
                { id: 'marca', label: 'Marca & Cores' },
                { id: 'hero', label: 'Hero & Barra Top' },
                { id: 'animacoes', label: 'Animações & 3D' },
                { id: 'secoes', label: 'Seções Home' },
                { id: 'institucional', label: 'Institucional' },
                { id: 'faq', label: 'FAQ' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSectionTab(t.id)}
                className={`px-3 py-1.5 rounded font-medium ${
                  sectionTab === t.id ? 'bg-[#141414] text-white' : 'bg-[#F8F5EE] text-[#141414]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {sectionTab === 'marca' && (
            <div className="space-y-3.5">
              <div>
                <label className="block font-medium mb-1">Nome da Marca</label>
                <input
                  type="text"
                  value={draft.brandName}
                  onChange={(e) => updateDraft((p) => ({ ...p, brandName: e.target.value }))}
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Slogan</label>
                <input
                  type="text"
                  value={draft.slogan}
                  onChange={(e) => updateDraft((p) => ({ ...p, slogan: e.target.value }))}
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">URL do Logotipo Personalizado (opcional)</label>
                <input
                  type="url"
                  value={draft.customLogoUrl}
                  onChange={(e) => updateDraft((p) => ({ ...p, customLogoUrl: e.target.value }))}
                  placeholder="Deixe vazio para usar o emblema oficial"
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Fonte Títulos</label>
                  <select
                    value={draft.typography.displayFont}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        typography: {
                          ...p.typography,
                          displayFont: e.target.value as 'Cormorant Garamond' | 'Playfair Display',
                        },
                      }))
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
                  >
                    <option value="Cormorant Garamond">Cormorant Garamond</option>
                    <option value="Playfair Display">Playfair Display</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Dourado Metálico</label>
                  <input
                    type="color"
                    value={draft.colors.gold}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        colors: { ...p.colors, gold: e.target.value },
                      }))
                    }
                    className="w-full h-9 border border-[#141414]/15 rounded p-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-medium mb-1">Obsidiana</label>
                  <input
                    type="color"
                    value={draft.colors.black}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        colors: { ...p.colors, black: e.target.value },
                      }))
                    }
                    className="w-full h-8 border border-[#141414]/15 rounded p-0.5"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Champagne</label>
                  <input
                    type="color"
                    value={draft.colors.champagne}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        colors: { ...p.colors, champagne: e.target.value },
                      }))
                    }
                    className="w-full h-8 border border-[#141414]/15 rounded p-0.5"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Marfim</label>
                  <input
                    type="color"
                    value={draft.colors.ivory}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        colors: { ...p.colors, ivory: e.target.value },
                      }))
                    }
                    className="w-full h-8 border border-[#141414]/15 rounded p-0.5"
                  />
                </div>
              </div>
              <div className="pt-2 border-t border-[#141414]/10">
                <label className="block font-medium mb-2">
                  Modo de Cor Principal do Site (Noturno / Claro)
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => updateDraft((p) => ({ ...p, themeMode: 'dark' }))}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded border font-medium transition-colors ${
                      (draft.themeMode || 'dark') === 'dark'
                        ? 'bg-[#0B0B0D] text-[#E5D5BC] border-[#0B0B0D]'
                        : 'bg-[#F8F5EE] text-[#141414] border-[#141414]/15 hover:border-[#C5A059]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5 text-[#C5A059]" />
                    Noturno (Obsidiana)
                  </button>
                  <button
                    type="button"
                    onClick={() => updateDraft((p) => ({ ...p, themeMode: 'light' }))}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded border font-medium transition-colors ${
                      draft.themeMode === 'light'
                        ? 'bg-[#C5A059] text-[#0B0B0D] border-[#C5A059] font-semibold'
                        : 'bg-[#F8F5EE] text-[#141414] border-[#141414]/15 hover:border-[#C5A059]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    Claro (Marfim)
                  </button>
                </div>
              </div>
            </div>
          )}

          {sectionTab === 'hero' && (
            <div className="space-y-3.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.showTopBar}
                  onChange={(e) => updateDraft((p) => ({ ...p, showTopBar: e.target.checked }))}
                />
                Exibir barra superior promocional
              </label>
              <div>
                <label className="block font-medium mb-1">
                  Mensagens da barra superior (1 por linha)
                </label>
                <textarea
                  rows={3}
                  value={draft.topBarMessages.join('\n')}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      topBarMessages: e.target.value.split('\n').filter(Boolean),
                    }))
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Título Principal do Hero</label>
                <input
                  type="text"
                  value={draft.hero.title}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, hero: { ...p.hero, title: e.target.value } }))
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Subtítulo do Hero</label>
                <textarea
                  rows={2}
                  value={draft.hero.subtitle}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, hero: { ...p.hero, subtitle: e.target.value } }))
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Botão Primário</label>
                  <input
                    type="text"
                    value={draft.hero.primaryCtaLabel}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, primaryCtaLabel: e.target.value },
                      }))
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Botão Secundário</label>
                  <input
                    type="text"
                    value={draft.hero.secondaryCtaLabel}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, secondaryCtaLabel: e.target.value },
                      }))
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Imagem de Fundo do Hero (URL)</label>
                <input
                  type="text"
                  value={draft.hero.imageUrl}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, hero: { ...p.hero, imageUrl: e.target.value } }))
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Vídeo de Fundo do Hero (URL MP4 opcional)</label>
                <input
                  type="url"
                  value={draft.hero.videoUrl}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, hero: { ...p.hero, videoUrl: e.target.value } }))
                  }
                  placeholder="https://..."
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
            </div>
          )}

          {sectionTab === 'animacoes' && (
            <div className="space-y-4">
              <div className="p-3 rounded bg-[#F8F5EE] border border-[#141414]/10 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#141414] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#9A7820]" />
                    Motor Visual 3D &amp; Scrollytelling
                  </p>
                  <p className="text-[11px] text-[#666666] mt-0.5">
                    Respeita automaticamente o modo econômico / prefers-reduced-motion do visitante.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={draftMotion.enabled}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      motion: { ...draftMotion, enabled: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-[#141414]"
                />
              </div>

              <div>
                <label className="block font-medium mb-1.5">Intensidade das Animações</label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'low', label: 'Suave' },
                      { id: 'medium', label: 'Equilibrada' },
                      { id: 'high', label: 'Cinematográfica' },
                    ] as { id: AnimationIntensity; label: string }[]
                  ).map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          motion: { ...draftMotion, intensity: lvl.id },
                        }))
                      }
                      className={`py-2 px-2 rounded border font-medium ${
                        draftMotion.intensity === lvl.id
                          ? 'bg-[#141414] text-white border-[#141414]'
                          : 'bg-[#F8F5EE] text-[#141414] border-[#141414]/15'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-medium">Velocidade dos Movimentos</label>
                  <span className="font-mono-tabular font-semibold">
                    {draftMotion.speedMultiplier.toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.8}
                  step={0.05}
                  value={draftMotion.speedMultiplier}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      motion: {
                        ...draftMotion,
                        speedMultiplier: Number.parseFloat(e.target.value) || 1,
                      },
                    }))
                  }
                  className="w-full accent-[#141414]"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Liga Padrão das Alianças 3D</label>
                <select
                  value={draftMotion.ringMetalPreset}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      motion: {
                        ...draftMotion,
                        ringMetalPreset: e.target.value as RingMetalPreset,
                      },
                    }))
                  }
                  className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
                >
                  <option value="ouro_amarelo">Ouro Amarelo 18K 750</option>
                  <option value="ouro_rose">Ouro Rosé 18K</option>
                  <option value="ouro_branco">Ouro Branco 18K</option>
                  <option value="bicolor">Bicolor (Ouro + Branco)</option>
                </select>
                <p className="text-[10px] text-[#666666] mt-1">
                  Geometria procedural 3D de estúdio (compatível com substituição futura por modelos GLB).
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#141414]/10">
                <p className="font-medium text-[#141414]">Ativação Individual de Efeitos</p>
                {(
                  [
                    ['enable3DRings', 'Alianças 3D em WebGL (Three.js)'],
                    ['enableSmoothScroll', 'Rolagem Suave (Lenis + GSAP)'],
                    ['enableParticles', 'Partículas Douradas Flutuantes'],
                    ['enableParallax', 'Parallax Multicamadas'],
                    ['enableScrollPinning', 'Pinning & Coleções Horizontais'],
                    ['enableMagneticButtons', 'Botões Magnéticos ao Cursor'],
                    ['enableCard3D', 'Cards 3D & Luz Especular'],
                    ['enableSvgDraw', 'Traçado Progressivo Dourado (SVG)'],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center justify-between gap-2 p-2 rounded border border-[#141414]/10 cursor-pointer hover:bg-[#F8F5EE]"
                  >
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(draftMotion[key])}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          motion: { ...draftMotion, [key]: e.target.checked },
                        }))
                      }
                      className="accent-[#141414]"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {sectionTab === 'secoes' && (
            <div className="space-y-2">
              <p className="text-[#666666] mb-2">
                Reordene ou oculte as seções exibidas na página inicial:
              </p>
              {[...draft.homeSections]
                .sort((a, b) => a.order - b.order)
                .map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="p-2.5 border border-[#141414]/10 rounded flex items-center justify-between gap-2"
                  >
                    <span className={sec.visible ? 'font-medium' : 'text-[#666666] line-through'}>
                      {sec.label}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        className="p-1 hover:bg-[#F8F5EE] rounded"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        className="p-1 hover:bg-[#F8F5EE] rounded"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            homeSections: p.homeSections.map((s) =>
                              s.id === sec.id ? { ...s, visible: !s.visible } : s
                            ),
                          }))
                        }
                        className="p-1 hover:bg-[#F8F5EE] rounded"
                      >
                        {sec.visible ? (
                          <Eye className="w-3.5 h-3.5 text-[#96743B]" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-[#666666]" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {sectionTab === 'institucional' && (
            <div className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Título História</label>
                <input
                  type="text"
                  value={draft.institutional.historyTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      institutional: { ...p.institutional, historyTitle: e.target.value },
                    }))
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">História da Empresa</label>
                <textarea
                  rows={3}
                  value={draft.institutional.historyText}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      institutional: { ...p.institutional, historyText: e.target.value },
                    }))
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Qualidade dos Materiais</label>
                <textarea
                  rows={2}
                  value={draft.institutional.materialsQuality}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      institutional: { ...p.institutional, materialsQuality: e.target.value },
                    }))
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Garantia e Certificação</label>
                <textarea
                  rows={2}
                  value={draft.institutional.warrantyAndCertificationText}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      institutional: {
                        ...p.institutional,
                        warrantyAndCertificationText: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>
            </div>
          )}

          {sectionTab === 'faq' && (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {draft.faq.map((item) => (
                <div key={item.id} className="p-3 border border-[#141414]/10 rounded space-y-2">
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        faq: p.faq.map((f) =>
                          f.id === item.id ? { ...f, question: e.target.value } : f
                        ),
                      }))
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-1.5 font-medium"
                  />
                  <textarea
                    rows={2}
                    value={item.answer}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        faq: p.faq.map((f) =>
                          f.id === item.id ? { ...f, answer: e.target.value } : f
                        ),
                      }))
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-1.5"
                  />
                </div>
              ))}
            </div>
          )}

          {history.length > 0 && (
            <div className="pt-4 border-t border-[#141414]/10">
              <p className="font-semibold mb-2">Restaurar versão anterior</p>
              <div className="flex flex-wrap gap-1.5">
                {history.slice(0, 4).map((ver, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      restoreVersion(idx);
                      addToast({ type: 'success', title: `Versão v${ver.version} restaurada` });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    v{ver.version}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live Responsive Preview */}
        <div className="xl:col-span-7 bg-white border border-[#141414]/10 rounded-md p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#141414]/10 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
              Pré-visualização do Rascunho
            </span>
            <div className="inline-flex bg-[#F8F5EE] p-1 rounded gap-1">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`p-1.5 rounded ${
                  previewDevice === 'desktop' ? 'bg-white shadow-sm' : 'text-[#666666]'
                }`}
                title="Desktop"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('tablet')}
                className={`p-1.5 rounded ${
                  previewDevice === 'tablet' ? 'bg-white shadow-sm' : 'text-[#666666]'
                }`}
                title="Tablet"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`p-1.5 rounded ${
                  previewDevice === 'mobile' ? 'bg-white shadow-sm' : 'text-[#666666]'
                }`}
                title="Mobile"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-[#F8F5EE] p-4 rounded flex justify-center overflow-x-auto">
            <div
              className={`${previewWidthClass} ${
                draft.themeMode === 'light'
                  ? 'bg-[#F7F4ED] text-[#141417] border-[#141414]/15'
                  : 'bg-[#0B0B0D] text-[#F5F2EB] border-white/15'
              } border rounded overflow-hidden shadow-md transition-all`}
            >
              {draft.showTopBar && draft.topBarMessages[0] && (
                <div
                  className={`${
                    draft.themeMode === 'light'
                      ? 'bg-[#ECE7DC] text-[#7A5B26]'
                      : 'bg-[#070709] text-[#E5D5BC]'
                  } text-[10px] py-1.5 text-center uppercase tracking-widest`}
                >
                  {draft.topBarMessages[0]}
                </div>
              )}
              <div className="px-4 py-3 border-b border-current/10 flex items-center justify-between">
                <span className="font-display font-semibold tracking-wider text-sm">
                  {draft.brandName}
                </span>
                <span className="text-[10px] opacity-70">{draft.slogan}</span>
              </div>
              <div
                className={`relative h-64 ${
                  draft.themeMode === 'light' ? 'bg-[#F7F4ED] text-[#141417]' : 'bg-[#0B0B0D] text-[#F5F2EB]'
                } flex items-center p-6`}
              >
                <img
                  src={draft.hero.imageUrl}
                  alt="Preview Hero"
                  className={`absolute inset-0 w-full h-full object-cover ${
                    draft.themeMode === 'light' ? 'opacity-25' : 'opacity-50'
                  }`}
                />
                <div className="relative z-10 max-w-md">
                  <h3 className="font-display text-2xl font-semibold leading-tight">
                    {draft.hero.title}
                  </h3>
                  <p className="text-xs opacity-80 mt-2">{draft.hero.subtitle}</p>
                  <div className="mt-4 flex gap-2">
                    <span
                      className="px-3 py-1.5 text-[10px] font-semibold uppercase rounded text-[#0B0B0D]"
                      style={{ backgroundColor: draft.colors.gold }}
                    >
                      {draft.hero.primaryCtaLabel}
                    </span>
                    <span className="px-3 py-1.5 text-[10px] font-semibold uppercase rounded border border-current/30">
                      {draft.hero.secondaryCtaLabel}
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-4 text-[11px] opacity-75 flex flex-wrap gap-2">
                {[...draft.homeSections]
                  .filter((s) => s.visible)
                  .sort((a, b) => a.order - b.order)
                  .map((s) => (
                    <span key={s.id} className="px-2 py-0.5 bg-current/10 rounded">
                      {s.order}. {s.label}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CategoriesCollectionsModule: React.FC<{ mode: 'categories' | 'collections' }> = ({
  mode,
}) => {
  const {
    categories,
    collections,
    upsertCategory,
    deleteCategory,
    upsertCollection,
    deleteCollection,
  } = useCatalogStore();
  const { addToast } = useToastStore();

  const [newName, setNewName] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    if (mode === 'categories') {
      upsertCategory({
        id: `cat-${Date.now()}`,
        name: newName.trim(),
        slug: slugify(newName),
        description: newDescription.trim(),
        imageUrl: categories[0]?.imageUrl || '',
        order: categories.length + 1,
        visible: true,
      });
    } else {
      upsertCollection({
        id: `col-${Date.now()}`,
        name: newName.trim(),
        slug: slugify(newName),
        subtitle: newSubtitle.trim() || 'Coleção exclusiva',
        description: newDescription.trim(),
        imageUrl: collections[0]?.imageUrl || '',
        order: collections.length + 1,
        visible: true,
      });
    }
    setNewName('');
    setNewSubtitle('');
    setNewDescription('');
    addToast({ type: 'success', title: 'Registro adicionado' });
  };

  const list = mode === 'categories' ? categories : collections;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#141414]">
        {mode === 'categories' ? 'Gerenciar Categorias' : 'Gerenciar Coleções Especiais'}
      </h1>

      <form
        onSubmit={handleAdd}
        className="bg-white border border-[#141414]/10 rounded-md p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-xs"
      >
        <div>
          <label className="block font-medium mb-1">Nome *</label>
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full border border-[#141414]/15 rounded px-3 py-2"
          />
        </div>
        {mode === 'collections' && (
          <div>
            <label className="block font-medium mb-1">Subtítulo</label>
            <input
              type="text"
              value={newSubtitle}
              onChange={(e) => setNewSubtitle(e.target.value)}
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
        )}
        <div className={mode === 'categories' ? 'sm:col-span-2' : ''}>
          <label className="block font-medium mb-1">Descrição</label>
          <input
            type="text"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="w-full border border-[#141414]/15 rounded px-3 py-2"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 py-2 px-4 bg-[#141414] text-white font-medium rounded hover:bg-[#96743B]"
        >
          <Plus className="w-4 h-4" />
          Adicionar
        </button>
      </form>

      <div className="bg-white border border-[#141414]/10 rounded-md divide-y divide-[#141414]/8 text-xs">
        {list.map((item) => (
          <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={item.name}
                onChange={(e) => {
                  if (mode === 'categories') {
                    upsertCategory({ ...(item as typeof categories[number]), name: e.target.value });
                  } else {
                    upsertCollection({
                      ...(item as typeof collections[number]),
                      name: e.target.value,
                    });
                  }
                }}
                className="font-semibold text-sm text-[#141414] border-b border-transparent focus:border-[#C5A059] focus:outline-none w-full max-w-md"
              />
              <p className="text-[#666666] mt-0.5">{item.description}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (mode === 'categories') {
                    upsertCategory({ ...(item as typeof categories[number]), visible: !item.visible });
                  } else {
                    upsertCollection({
                      ...(item as typeof collections[number]),
                      visible: !item.visible,
                    });
                  }
                }}
                className="px-3 py-1.5 border border-[#141414]/15 rounded"
              >
                {item.visible ? 'Visível' : 'Oculto'}
              </button>
              <button
                type="button"
                onClick={() =>
                  mode === 'categories' ? deleteCategory(item.id) : deleteCollection(item.id)
                }
                className="p-1.5 text-[#666666] hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CustomizationsModule: React.FC = () => {
  const { customizerOptions, updateCustomizerOptions } = useCatalogStore();
  const { addToast } = useToastStore();

  const allMaterials: GoldColor[] = ['Ouro Amarelo', 'Ouro Branco', 'Ouro Rosé', 'Bicolor', 'Tricolor'];
  const allModels: RingModel[] = ['Tradicional', 'Reta', 'Anatômica', 'Abaulada', 'Trabalhada', 'Personalizada'];
  const allFinishes: RingFinish[] = ['Polido', 'Fosco', 'Escovado', 'Diamantado', 'Misto'];

  const toggleItem = <T,>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#141414]">
          Variantes do Configurador Personalizado
        </h1>
        <p className="text-xs text-[#666666] mt-0.5">
          O configurador público exibe apenas as variantes habilitadas aqui.
        </p>
      </div>

      <div className="bg-white border border-[#141414]/10 rounded-md p-6 space-y-6 text-xs">
        <div>
          <p className="font-semibold mb-2">Materiais Disponíveis</p>
          <div className="flex flex-wrap gap-2">
            {allMaterials.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() =>
                  updateCustomizerOptions({
                    ...customizerOptions,
                    materials: toggleItem(customizerOptions.materials, m),
                  })
                }
                className={`px-3 py-1.5 rounded border ${
                  customizerOptions.materials.includes(m)
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white border-[#141414]/15'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-semibold mb-2">Modelos Disponíveis</p>
          <div className="flex flex-wrap gap-2">
            {allModels.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() =>
                  updateCustomizerOptions({
                    ...customizerOptions,
                    models: toggleItem(customizerOptions.models, m),
                  })
                }
                className={`px-3 py-1.5 rounded border ${
                  customizerOptions.models.includes(m)
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white border-[#141414]/15'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-semibold mb-2">Acabamentos Disponíveis</p>
          <div className="flex flex-wrap gap-2">
            {allFinishes.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() =>
                  updateCustomizerOptions({
                    ...customizerOptions,
                    finishes: toggleItem(customizerOptions.finishes, f),
                  })
                }
                className={`px-3 py-1.5 rounded border ${
                  customizerOptions.finishes.includes(f)
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white border-[#141414]/15'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#141414]/10">
          <div>
            <label className="block font-medium mb-1">Larguras (mm, separadas por vírgula)</label>
            <input
              type="text"
              value={customizerOptions.widthsMm.join(', ')}
              onChange={(e) => {
                const nums = e.target.value
                  .split(',')
                  .map((s) => Number.parseFloat(s.trim()))
                  .filter((n) => !Number.isNaN(n) && n > 0);
                if (nums.length > 0) {
                  updateCustomizerOptions({ ...customizerOptions, widthsMm: nums });
                }
              }}
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Pedras (separadas por vírgula)</label>
            <input
              type="text"
              value={customizerOptions.stones.join(', ')}
              onChange={(e) =>
                updateCustomizerOptions({
                  ...customizerOptions,
                  stones: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Limite Gravação (caracteres)</label>
            <input
              type="number"
              min="10"
              max="60"
              value={customizerOptions.engravingMaxChars}
              onChange={(e) =>
                updateCustomizerOptions({
                  ...customizerOptions,
                  engravingMaxChars: Number.parseInt(e.target.value, 10) || 30,
                })
              }
              className="w-full border border-[#141414]/15 rounded px-3 py-2"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => addToast({ type: 'success', title: 'Regras de personalização salvas' })}
          className="px-5 py-2 bg-[#141414] text-white font-medium rounded hover:bg-[#96743B]"
        >
          Confirmar Opções
        </button>
      </div>
    </div>
  );
};
