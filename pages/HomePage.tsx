import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ChevronDown,
  MessageCircle,
  Ruler,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { motion as m } from 'motion/react';
import { Link } from 'react-router-dom';
import { GoldenSvgDivider } from '../components/motion/GoldenSvgDivider';
import { MagneticButton } from '../components/motion/MagneticButton';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { RingsCanvasScene } from '../components/three/RingsCanvasScene';
import {
  OFFICIAL_INSTAGRAM_HANDLE,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_PHONE_DISPLAY,
} from '../config/seedData';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useMotionConfig } from '../hooks/useMotionConfig';
import { useCatalogStore } from '../stores/useCatalogStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { Product } from '../types';
import { formatBRL } from '../utils/formatters';
import { sanitizeExternalUrl } from '../utils/validation';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

gsap.registerPlugin(ScrollTrigger);

const InstagramMiniIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    className="w-3.5 h-3.5"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const STORY_CHAPTERS = [
  {
    step: 'Capítulo I · Precisão em Ouro 18K',
    title: 'Da liga pura 750 à escultura anatômica.',
    body: 'Cada aliança nasce com perfil interno conforto, espessura calibrada e polimento espelhado sob luz de estúdio.',
    align: 'left' as const,
  },
  {
    step: 'Capítulo II · Dualidade em Equilíbrio',
    title: 'Duas trajetórias que se moldam em harmonia.',
    body: 'Aro masculino robusto e aro feminino com cravação opcional se separam em detalhes autorais antes do encaixe definitivo.',
    align: 'split' as const,
  },
  {
    step: 'Capítulo III · Reflexos & Atmosfera',
    title: 'Acabamentos polidos, acetinados e diamantados.',
    body: 'O ouro amarelo, rosé ou branco reflete cada ângulo de luz com intensidade artesanal e durabilidade permanente.',
    align: 'right' as const,
  },
  {
    step: 'Capítulo IV · A União',
    title: 'Quando dois elos se reencontram para sempre.',
    body: 'Escolha seu modelo no catálogo ou personalize largura, acabamento e gravação direta com nossa equipe.',
    align: 'center' as const,
  },
];

export const HomePage: React.FC = () => {
  const { published, storefrontTheme } = useSiteConfigStore();
  const { products, categories, collections, reviews } = useCatalogStore();
  const motionCfg = useMotionConfig();

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(published.faq[0]?.id || null);
  const [metalFilter, setMetalFilter] = useState<string>('Todos');

  const pageRootRef = useRef<HTMLDivElement | null>(null);
  const heroTriggerRef = useRef<HTMLDivElement | null>(null);
  const storyContainerRef = useRef<HTMLDivElement | null>(null);
  const horizontalWrapperRef = useRef<HTMLDivElement | null>(null);
  const horizontalTrackRef = useRef<HTMLDivElement | null>(null);
  const atelierImgRef = useRef<HTMLDivElement | null>(null);

  // Ref updated directly inside GSAP ScrollTrigger — zero React re-renders per frame
  const scrollProgressRef = useRef<number>(0);

  useDocumentMeta({
    title: `${published.brandName} — Alta Ourivesaria em Ouro 18K & Experiência 3D`,
    description:
      'Catálogo de luxo de alianças em Ouro 18K 750 com visualização 3D, coleções autorais, valores transparentes e orçamento direto via WhatsApp.',
  });

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'active'),
    [products]
  );

  const showcaseProducts = useMemo(() => {
    const base = activeProducts.filter((p) =>
      metalFilter === 'Todos'
        ? p.isFeatured
        : metalFilter === 'Trabalhadas'
          ? p.model === 'Trabalhada' || p.finish === 'Diamantado' || p.finish === 'Misto'
          : p.goldColor === metalFilter
    );
    return (base.length > 0 ? base : activeProducts).slice(0, 6);
  }, [activeProducts, metalFilter]);

  const spotlightProduct = useMemo(
    () => activeProducts.find((p) => p.isFeatured && p.price !== null) || activeProducts[0],
    [activeProducts]
  );

  const visibleCategories = useMemo(
    () => [...categories].filter((c) => c.visible).sort((a, b) => a.order - b.order),
    [categories]
  );

  const visibleCollections = useMemo(
    () => [...collections].filter((c) => c.visible).sort((a, b) => a.order - b.order),
    [collections]
  );

  const visibleReviews = useMemo(() => reviews.filter((r) => r.visible), [reviews]);

  const orderedSections = useMemo(
    () => [...published.homeSections].filter((s) => s.visible).sort((a, b) => a.order - b.order),
    [published.homeSections]
  );

  const heroVideo = sanitizeExternalUrl(published.hero.videoUrl);
  const directWaUrl = buildWhatsAppUrl(
    published.company.whatsappNumber,
    buildWhatsAppMessage({ source: 'float' })
  );
  const instagramHref =
    sanitizeExternalUrl(published.company.instagramUrl) || OFFICIAL_INSTAGRAM_URL;
  const instagramHandle = published.company.instagramHandle || OFFICIAL_INSTAGRAM_HANDLE;

  const catalogQuickLinks = useMemo(() => {
    const pickSlugs = [
      'aliancas-de-casamento',
      'aliancas-de-noivado',
      'aliancas-modernas',
      'aliancas-trabalhadas',
      'solitarios-e-aparadores',
    ];
    return pickSlugs
      .map((slug) => visibleCategories.find((c) => c.slug === slug))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .map((cat) => {
        const prices = activeProducts
          .filter((p) => p.categoryId === cat.id && p.price !== null)
          .map((p) => p.promotionalPrice ?? p.price ?? 0);
        const minPrice = prices.length > 0 ? Math.min(...prices) : null;
        return { ...cat, minPrice };
      });
  }, [visibleCategories, activeProducts]);

  // Master GSAP + ScrollTrigger Choreography (Hero Parallax, 10-Step Scrollytelling, Horizontal Collections)
  useEffect(() => {
    const root = pageRootRef.current;
    if (!root) return;

    if (!motionCfg.effectiveEnabled) {
      scrollProgressRef.current = 0;
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Hero opening entrance & subtle multi-layer parallax
      if (heroTriggerRef.current) {
        const heroBg = heroTriggerRef.current.querySelector('[data-hero-parallax]');
        if (heroBg && motionCfg.enableParallax) {
          gsap.to(heroBg, {
            yPercent: 16 * motionCfg.intensityFactor,
            ease: 'none',
            scrollTrigger: {
              trigger: heroTriggerRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }
      }

      // 2. Scrollytelling 10-step bidirectional ScrollTrigger driving Three.js rings & narrative beats
      const storyEl = storyContainerRef.current;
      if (storyEl) {
        ScrollTrigger.create({
          trigger: storyEl,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
          },
        });

        const chapterNodes = storyEl.querySelectorAll<HTMLElement>('[data-story-chapter]');
        chapterNodes.forEach((node) => {
          gsap.fromTo(
            node,
            {
              opacity: 0.2,
              y: 36 * motionCfg.intensityFactor,
            },
            {
              opacity: 1,
              y: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: node,
                start: 'top 82%',
                end: 'center 52%',
                scrub: 0.7,
              },
            }
          );
        });

        // Step 7: Soft background & mood morphing
        const auraEl = storyEl.querySelector<HTMLElement>('[data-story-aura]');
        if (auraEl) {
          gsap.fromTo(
            auraEl,
            { opacity: 0.25, scale: 0.92 },
            {
              opacity: 0.85,
              scale: 1.15,
              ease: 'none',
              scrollTrigger: {
                trigger: storyEl,
                start: 'top center',
                end: 'bottom bottom',
                scrub: 0.9,
              },
            }
          );
        }
      }

      // 3. Horizontal Scroll Gallery for Collections on Desktop (>=1024px)
      const horizWrap = horizontalWrapperRef.current;
      const horizTrack = horizontalTrackRef.current;
      if (horizWrap && horizTrack && window.innerWidth >= 1024 && motionCfg.enableScrollPinning) {
        const getScrollDistance = () =>
          Math.max(0, horizTrack.scrollWidth - horizWrap.clientWidth + 48);

        if (getScrollDistance() > 20) {
          gsap.to(horizTrack, {
            x: () => -getScrollDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: horizWrap,
              start: 'top 14%',
              end: () => `+=${getScrollDistance()}`,
              pin: true,
              scrub: 0.95,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });
        }
      }

      // 4. Institutional Atelier Parallax Reveal
      if (atelierImgRef.current && motionCfg.enableParallax) {
        const innerImg = atelierImgRef.current.querySelector('img');
        if (innerImg) {
          gsap.fromTo(
            innerImg,
            { scale: 1.14, yPercent: -6 },
            {
              scale: 1.02,
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: atelierImgRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }
      }
    }, root);

    return () => ctx.revert();
  }, [
    motionCfg.effectiveEnabled,
    motionCfg.enableParallax,
    motionCfg.enableScrollPinning,
    motionCfg.intensityFactor,
    orderedSections.length,
    visibleCollections.length,
  ]);

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'hero':
        return (
          <div key="hero" ref={storyContainerRef} className="relative bg-[#080808]">
            {/* Sticky/Fixed Background Stage hosting the 3D Twin Gold Rings across the Hero + Narrative */}
            <div className="relative">
              {/* Layer A: Full-Screen Luxury Opening */}
              <section
                ref={heroTriggerRef}
                className="relative min-h-[86vh] lg:min-h-[92vh] flex flex-col justify-between overflow-x-clip"
              >
                {/* Video / Macro Image Backdrop with Parallax */}
                <div data-hero-parallax className="absolute inset-0 pointer-events-none">
                  {heroVideo ? (
                    <video
                      src={heroVideo}
                      autoPlay
                      muted
                      loop
                      playsInline
                      poster={published.hero.imageUrl}
                      className={`w-full h-full object-cover ${
                        storefrontTheme === 'light' ? 'opacity-22' : 'opacity-36'
                      }`}
                    />
                  ) : (
                    <SafeImage
                      src={published.hero.imageUrl}
                      alt={published.hero.title}
                      loading="eager"
                      className={`w-full h-full object-cover ${
                        storefrontTheme === 'light' ? 'opacity-22' : 'opacity-34'
                      }`}
                    />
                  )}
                </div>

                <div className="arch-grid-bg absolute inset-0 pointer-events-none" />
                <div
                  className={`absolute inset-0 pointer-events-none ${
                    storefrontTheme === 'light'
                      ? 'bg-gradient-to-r from-[#F8F5EF] via-[#F8F5EF]/88 to-[#F8F5EF]/48'
                      : 'bg-gradient-to-r from-[#080808] via-[#080808]/80 to-[#080808]/40'
                  }`}
                  style={{
                    opacity: Math.min(0.96, Math.max(0.45, published.hero.overlayOpacity + 0.16)),
                  }}
                />
                <div
                  className={`absolute inset-0 pointer-events-none ${
                    storefrontTheme === 'light'
                      ? 'bg-gradient-to-t from-[#F8F5EF] via-transparent to-transparent'
                      : 'bg-gradient-to-t from-[#080808] via-transparent to-transparent'
                  }`}
                />

                {/* Real-time Three.js Twin Wedding Rings Canvas + Golden Particles */}
                <div className="sticky top-16 h-[calc(100vh-4rem)] w-full pointer-events-none z-10 -mb-[calc(100vh-4rem)]">
                  <RingsCanvasScene
                    scrollProgressRef={scrollProgressRef}
                    enabled={motionCfg.enable3DRings}
                    enableParticles={motionCfg.enableParticles}
                    intensityFactor={motionCfg.intensityFactor}
                    speedMultiplier={motionCfg.effectiveSpeed}
                    ringMetalPreset={motionCfg.ringMetalPreset}
                    themeMode={storefrontTheme}
                    fallbackImageUrl={published.hero.imageUrl}
                    className="w-full h-full"
                  />
                </div>

                {/* Foreground Hero Editorial Copy & Spotlight */}
                <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 sm:py-12 w-full my-auto space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <m.div
                      initial={motionCfg.effectiveEnabled ? { opacity: 0, y: 24 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.75 / motionCfg.effectiveSpeed, ease: [0.22, 1, 0.36, 1] }}
                      className="lg:col-span-7 space-y-5"
                    >
                      <div className="inline-flex items-center gap-3">
                        <span className="w-8 h-[1px] bg-[#D4AF37]" aria-hidden="true" />
                        <span className="font-engraved text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
                          {published.slogan}
                        </span>
                      </div>

                      <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.75rem] font-semibold text-[#F8F5EF] leading-[1.06] tracking-tight text-balance">
                        {published.hero.title}
                      </h1>

                      <p className="text-sm sm:text-base text-[#E8D5B5]/90 leading-relaxed max-w-xl">
                        {published.hero.subtitle}
                      </p>

                      {/* Magnetic CTAs */}
                      <div className="pt-2 flex flex-wrap items-center gap-3">
                        <MagneticButton>
                          <Link
                            to="/catalogo"
                            className="h-11 sm:h-12 inline-flex items-center justify-center gap-2 px-5 sm:px-6 bg-[#D4AF37] text-[#080808] text-xs font-semibold uppercase tracking-[0.14em] rounded hover:bg-[#E8D5B5] transition-colors whitespace-nowrap shadow-[0_12px_30px_rgba(212,175,55,0.25)]"
                          >
                            <span>{published.hero.primaryCtaLabel || 'Catálogo'}</span>
                            <ArrowRight className="w-4 h-4 shrink-0" />
                          </Link>
                        </MagneticButton>

                        {directWaUrl && (
                          <MagneticButton>
                            <a
                              href={directWaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-11 sm:h-12 inline-flex items-center justify-center gap-2 px-5 bg-[#121216]/90 border border-[#D4AF37]/55 text-[#F8F5EF] text-xs font-semibold uppercase tracking-[0.12em] rounded hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
                            >
                              <MessageCircle className="w-4 h-4 text-[#D4AF37] shrink-0" />
                              <span>{published.hero.secondaryCtaLabel || 'WhatsApp'}</span>
                            </a>
                          </MagneticButton>
                        )}

                        <Link
                          to="/personalizar"
                          className="h-11 sm:h-12 inline-flex items-center justify-center gap-2 px-5 border border-white/15 bg-[#121216]/80 text-[#E8D5B5] text-xs font-medium uppercase tracking-[0.12em] rounded hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap"
                        >
                          <Sliders className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                          <span>Personalizar Sob Medida</span>
                        </Link>
                      </div>
                    </m.div>

                    {/* Right Spotlight Card — No backdrop-blur over WebGL */}
                    {spotlightProduct && (
                      <m.div
                        initial={motionCfg.effectiveEnabled ? { opacity: 0, y: 24 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.8 / motionCfg.effectiveSpeed,
                          delay: 0.12,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="lg:col-span-5"
                      >
                        <div className="relative bg-[#111114]/92 border border-white/15 rounded-lg p-4 sm:p-5 shadow-2xl">
                          <span className="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#D4AF37] rounded-tl-lg pointer-events-none" />
                          <span className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#D4AF37] rounded-br-lg pointer-events-none" />

                          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
                            <span className="font-engraved text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                              Edição em Destaque
                            </span>
                            <span className="font-mono-tabular text-[10px] text-[#9D978C]">
                              {spotlightProduct.sku}
                            </span>
                          </div>

                          <div className="grid grid-cols-12 gap-3.5 sm:gap-4 items-center">
                            <Link
                              to={`/produto/${spotlightProduct.slug}`}
                              className="col-span-5 aspect-square rounded overflow-hidden bg-[#18181D] border border-white/10 block"
                            >
                              <SafeImage
                                src={spotlightProduct.images[0]?.url}
                                alt={spotlightProduct.name}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                              />
                            </Link>
                            <div className="col-span-7 min-w-0 space-y-1.5">
                              <p className="text-[11px] uppercase tracking-wider text-[#D4AF37] truncate">
                                {spotlightProduct.goldType} · {spotlightProduct.widthMm}mm
                              </p>
                              <Link to={`/produto/${spotlightProduct.slug}`} className="block">
                                <h2 className="font-display text-lg sm:text-2xl font-semibold text-[#F8F5EF] leading-snug hover:text-[#D4AF37] transition-colors line-clamp-2">
                                  {spotlightProduct.name}
                                </h2>
                              </Link>
                              {spotlightProduct.price !== null && (
                                <div className="pt-0.5">
                                  <p className="text-base sm:text-lg font-semibold text-[#D4AF37] tabular-nums">
                                    {formatBRL(
                                      spotlightProduct.promotionalPrice ?? spotlightProduct.price
                                    )}
                                    <span className="text-[11px] font-normal text-[#9D978C]"> / par</span>
                                  </p>
                                  <p className="text-[11px] text-[#9D978C] tabular-nums">
                                    10x de{' '}
                                    {formatBRL(
                                      (spotlightProduct.promotionalPrice ?? spotlightProduct.price) /
                                        10
                                    )}{' '}
                                    s/ juros
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] text-[#9D978C]">
                              WhatsApp:{' '}
                              <strong className="font-mono-tabular text-[#F8F5EF]">
                                {OFFICIAL_PHONE_DISPLAY}
                              </strong>
                            </span>
                            <Link
                              to={`/produto/${spotlightProduct.slug}`}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37] hover:text-[#E8D5B5] whitespace-nowrap"
                            >
                              Ver detalhes & 360°
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </m.div>
                    )}
                  </div>

                  {/* Separated Equal-Height Category Selector */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-engraved text-[10px] uppercase tracking-[0.2em] text-[#9D978C]">
                        Catálogos por Categoria
                      </p>
                      <Link
                        to="/catalogo"
                        className="text-[11px] font-medium text-[#D4AF37] hover:text-[#E8D5B5] inline-flex items-center gap-1"
                      >
                        Comparativo completo
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 items-stretch">
                      <Link
                        to="/catalogo"
                        className="h-full p-3.5 rounded-md bg-[#111114]/92 border border-[#D4AF37]/45 hover:border-[#D4AF37] transition-colors flex flex-col justify-between group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono-tabular text-[10px] text-[#D4AF37]">00</span>
                          <ArrowRight className="w-3 h-3 text-[#D4AF37] opacity-70 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                        <div className="mt-2">
                          <p className="text-xs font-semibold text-[#E8D5B5] group-hover:text-[#D4AF37] truncate">
                            Todos os Modelos
                          </p>
                          <p className="text-[11px] text-[#9D978C] mt-0.5 tabular-nums">
                            {activeProducts.length} peças com valores
                          </p>
                        </div>
                      </Link>

                      {catalogQuickLinks.map((cat, idx) => (
                        <Link
                          key={cat.id}
                          to={`/catalogo?categoria=${encodeURIComponent(cat.slug)}`}
                          className="h-full p-3.5 rounded-md bg-[#111114]/88 border border-white/10 hover:border-[#D4AF37]/60 transition-colors flex flex-col justify-between group"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono-tabular text-[10px] text-[#9D978C]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <ArrowRight className="w-3 h-3 text-[#9D978C] opacity-0 group-hover:opacity-100 group-hover:text-[#D4AF37] transition-all" />
                          </div>
                          <div className="mt-2">
                            <p className="text-xs font-semibold text-[#F8F5EF] group-hover:text-[#D4AF37] truncate">
                              {cat.name}
                            </p>
                            <p className="text-[11px] text-[#D4AF37] mt-0.5 tabular-nums truncate">
                              {cat.minPrice !== null
                                ? `A partir de ${formatBRL(cat.minPrice)}`
                                : 'Ver modelos'}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Strip + Subtle Instagram Link */}
                <div className="relative z-20 border-t border-white/10 bg-[#080808]/92">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#9D978C]">
                      <span>
                        <strong className="font-mono-tabular text-[#D4AF37]">750</strong> Ouro 18K Maciço
                      </span>
                      <span className="hidden sm:inline w-px h-3 bg-white/15" aria-hidden="true" />
                      <span>
                        <strong className="font-mono-tabular text-[#D4AF37]">10–35</strong> Aros Sob Medida
                      </span>
                      <span className="hidden sm:inline w-px h-3 bg-white/15" aria-hidden="true" />
                      <span>
                        <strong className="font-mono-tabular text-[#D4AF37]">10x</strong> Sem Juros
                      </span>
                    </div>

                    {instagramHref && (
                      <a
                        href={instagramHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] text-[#E8D5B5]/85 hover:text-[#D4AF37] transition-colors self-start sm:self-auto"
                        title="Abrir Instagram oficial"
                      >
                        <InstagramMiniIcon />
                        <span>Instagram · {instagramHandle}</span>
                      </a>
                    )}
                  </div>
                </div>
              </section>

              {/* Layer B: 10-Step Scrollytelling Narrative Band (SVG Draw, Separation, Morphing Aura, Union Finale) */}
              <section
                aria-label="História das Alianças em Ouro 18K"
                className="relative z-20 border-t border-white/8"
              >
                {/* Ambient Golden Aura shifting smoothly during scroll */}
                <div
                  data-story-aura
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-12 bottom-12 mx-auto max-w-3xl rounded-full blur-3xl opacity-45"
                  style={{
                    background:
                      storefrontTheme === 'light'
                        ? 'radial-gradient(circle, rgba(212,175,55,0.2) 0%, transparent 65%)'
                        : 'radial-gradient(circle, rgba(212,175,55,0.16) 0%, rgba(232,213,181,0.06) 40%, transparent 72%)',
                  }}
                />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-14 sm:space-y-24">
                  <GoldenSvgDivider />

                  {STORY_CHAPTERS.map((chap, idx) => {
                    const isRight = chap.align === 'right';
                    const isCenter = chap.align === 'center';
                    const isSplit = chap.align === 'split';
                    return (
                      <div
                        key={chap.step}
                        data-story-chapter
                        className={`flex flex-col ${
                          isCenter
                            ? 'items-center text-center'
                            : isRight
                              ? 'lg:items-end lg:text-right'
                              : isSplit
                                ? 'lg:flex-row lg:items-center lg:justify-between gap-6'
                                : 'items-start text-left'
                        }`}
                      >
                        <div
                          className={`p-6 sm:p-8 rounded-lg border border-white/12 bg-[#111114]/90 shadow-xl ${
                            isCenter ? 'max-w-2xl' : 'max-w-lg'
                          }`}
                        >
                          <p className="font-engraved text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
                            {chap.step}
                          </p>
                          <h2 className="font-display text-2xl sm:text-4xl font-semibold text-[#F8F5EF] mt-2 leading-tight">
                            {chap.title}
                          </h2>
                          <p className="text-sm text-[#E8D5B5]/85 mt-3 leading-relaxed">
                            {chap.body}
                          </p>

                          {idx === STORY_CHAPTERS.length - 1 && (
                            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                              {directWaUrl && (
                                <MagneticButton>
                                  <a
                                    href={directWaUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#D4AF37] text-[#080808] text-xs font-semibold uppercase tracking-[0.14em] rounded hover:bg-[#E8D5B5] transition-colors"
                                  >
                                    <MessageCircle className="w-4 h-4" />
                                    Solicitar Orçamento no WhatsApp
                                  </a>
                                </MagneticButton>
                              )}
                              <Link
                                to="/catalogo"
                                className="inline-flex items-center gap-2 px-5 py-3 border border-white/15 text-[#F8F5EF] text-xs font-medium uppercase tracking-[0.12em] rounded hover:border-[#D4AF37]"
                              >
                                Explorar Catálogo
                                <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
                              </Link>
                            </div>
                          )}
                        </div>

                        {isSplit && (
                          <div className="p-6 rounded-lg border border-[#D4AF37]/25 bg-[#111114]/88 max-w-sm">
                            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#D4AF37]">
                              Engenharia Conforto
                            </p>
                            <div className="mt-3 grid grid-cols-2 gap-4 text-left">
                              <div>
                                <p className="font-display text-2xl font-semibold text-[#F8F5EF] tabular-nums">
                                  750
                                </p>
                                <p className="text-[11px] text-[#9D978C]">Teor Certificado</p>
                              </div>
                              <div>
                                <p className="font-display text-2xl font-semibold text-[#F8F5EF] tabular-nums">
                                  3–8 mm
                                </p>
                                <p className="text-[11px] text-[#9D978C]">Larguras Sob Medida</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <GoldenSvgDivider compact />
                </div>
              </section>
            </div>
          </div>
        );

      case 'collections':
        return (
          <section
            key="collections"
            ref={horizontalWrapperRef}
            className="py-16 sm:py-20 bg-[#080808] border-t border-white/8 overflow-x-clip"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-engraved text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-medium">
                  Coleções Autorais
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F8F5EF] mt-1">
                  Coleções em Movimento
                </h2>
              </div>
              <Link
                to="/colecoes"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF37] hover:text-[#E8D5B5] whitespace-nowrap"
              >
                Ver todas as coleções
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div
                ref={horizontalTrackRef}
                className="flex lg:flex-nowrap gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-3 no-scrollbar"
              >
                {visibleCollections.map((col, idx) => (
                  <Link
                    key={col.id}
                    to={`/catalogo?colecao=${encodeURIComponent(col.slug)}`}
                    className="group snap-start shrink-0 w-[82vw] sm:w-[340px] lg:w-[380px] border border-white/10 rounded-md overflow-hidden bg-[#121216] hover:border-[#D4AF37]/65 transition-colors flex flex-col"
                  >
                    <div className="relative aspect-[16/10] sm:aspect-[4/3] bg-[#18181D] overflow-hidden">
                      <SafeImage
                        src={col.imageUrl}
                        alt={col.name}
                        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-108"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121216] via-transparent to-black/20 pointer-events-none" />
                      <span className="keep-dark-chip absolute top-3 left-3 px-2 py-0.5 rounded bg-black/75 border border-white/15 font-mono-tabular text-[10px] text-[#D4AF37]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#D4AF37]">
                          {col.subtitle || 'Curadoria 18K'}
                        </p>
                        <h3 className="font-display text-2xl font-semibold text-[#F8F5EF] mt-1 group-hover:text-[#D4AF37] transition-colors">
                          {col.name}
                        </h3>
                        <p className="text-xs text-[#9D978C] mt-1.5 line-clamp-2 leading-relaxed">
                          {col.description}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#E8D5B5] group-hover:text-[#D4AF37]">
                        Explorar peças
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'featured':
        return (
          <section key="featured" className="py-16 sm:py-20 bg-[#101014] border-t border-white/8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <ScrollReveal>
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                  <div>
                    <p className="font-engraved text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-medium">
                      Catálogo Interativo com Valores
                    </p>
                    <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F8F5EF] mt-1">
                      Alianças em Evidência
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {['Todos', 'Ouro Amarelo', 'Ouro Branco', 'Ouro Rosé', 'Trabalhadas'].map(
                      (tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setMetalFilter(tab)}
                          className={`px-3.5 py-2 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                            metalFilter === tab
                              ? 'bg-[#D4AF37] text-[#080808] font-semibold'
                              : 'bg-[#121216] border border-white/10 text-[#E8D5B5]/80 hover:border-[#D4AF37]/50'
                          }`}
                        >
                          {tab}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </ScrollReveal>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {showcaseProducts.map((product, idx) => (
                  <ScrollReveal key={product.id} delayMs={Math.min(idx * 55, 250)}>
                    <ProductCard product={product} onQuickView={setQuickViewProduct} />
                  </ScrollReveal>
                ))}
              </div>

              <div className="mt-10 flex justify-center">
                <MagneticButton>
                  <Link
                    to="/catalogo"
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#D4AF37] text-[#080808] text-xs font-semibold uppercase tracking-[0.14em] rounded hover:bg-[#E8D5B5] transition-colors"
                  >
                    Ver Catálogo Completo ({activeProducts.length} modelos)
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </MagneticButton>
              </div>
            </div>
          </section>
        );

      case 'categories':
        return (
          <section key="categories" className="py-16 bg-[#080808] border-t border-white/8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="font-display text-3xl font-semibold text-[#F8F5EF] mb-8">
                Categorias da Joalheria
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {visibleCategories.map((cat, idx) => (
                  <Link
                    key={cat.id}
                    to={`/catalogo?categoria=${encodeURIComponent(cat.slug)}`}
                    className="group relative aspect-[4/3] rounded-md overflow-hidden block bg-[#16161B] border border-white/10 hover:border-[#D4AF37]/60"
                  >
                    <SafeImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      fallbackTitle={cat.name}
                      className="w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/45 to-transparent" />
                    <span className="keep-dark-chip absolute top-3.5 left-4 font-mono-tabular text-[11px] text-[#D4AF37]/90">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="keep-dark-caption absolute inset-x-0 bottom-0 p-5">
                      <h3 className="font-display text-xl font-semibold text-[#F8F5EF]">{cat.name}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'customizer':
        return (
          <section key="customizer" className="py-16 bg-[#080808] border-t border-white/8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <ScrollReveal>
                <div className="bg-[#121216] border border-[#D4AF37]/30 rounded-lg p-7 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6">
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-engraved text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-medium">
                      <Sparkles className="w-3.5 h-3.5" />
                      Atelier Digital Sob Medida
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F8F5EF] mt-2">
                      Configure seu par exclusivo em Ouro 18K
                    </h2>
                    <p className="text-xs sm:text-sm text-[#9D978C] mt-2 max-w-xl">
                      Defina liga, largura em milímetros, acabamento, cravação de pedras, aros e
                      gravação interna personalizada.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 shrink-0">
                    <MagneticButton>
                      <Link
                        to="/personalizar"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#D4AF37] text-[#080808] text-xs font-semibold uppercase tracking-[0.12em] rounded hover:bg-[#E8D5B5] transition-colors"
                      >
                        Iniciar Configurador
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </MagneticButton>
                    <Link
                      to="/guia-de-medidas"
                      className="inline-flex items-center gap-2 px-5 py-3 border border-white/15 text-[#F8F5EF] text-xs font-medium rounded hover:border-[#D4AF37]"
                    >
                      <Ruler className="w-3.5 h-3.5 text-[#D4AF37]" />
                      Guia de Medidas
                    </Link>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </section>
        );

      case 'institutional':
        return (
          <section key="institutional" className="py-16 sm:py-20 bg-[#101014] border-t border-white/8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div
                ref={atelierImgRef}
                className="lg:col-span-5 aspect-[16/10] sm:aspect-[4/3] rounded-lg overflow-hidden border border-white/10 bg-[#18181D]"
              >
                <SafeImage
                  src={published.institutional.atelierImageUrl}
                  alt={published.institutional.historyTitle}
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="lg:col-span-7 space-y-4">
                <p className="font-engraved text-xs uppercase tracking-[0.22em] text-[#D4AF37]">
                  Ourivesaria &amp; Tradição
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F8F5EF] leading-tight">
                  {published.institutional.historyTitle}
                </h2>
                <p className="text-sm text-[#9D978C] leading-relaxed">
                  {published.institutional.historyText}
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {published.institutional.differentials.slice(0, 4).map((diff, i) => (
                    <li
                      key={i}
                      className="p-3 rounded border border-white/8 bg-[#121216] text-xs text-[#E8D5B5]/90"
                    >
                      {diff}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        );

      case 'reviews':
        if (visibleReviews.length === 0) return null;
        return (
          <section key="reviews" className="py-16 bg-[#080808] border-t border-white/8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {visibleReviews.map((rev) => (
                <article key={rev.id} className="p-6 rounded-md border border-white/10 bg-[#121216]">
                  <p className="text-xs text-[#D4AF37]">Nota {rev.rating}/5</p>
                  <p className="text-sm text-[#F8F5EF] mt-2">“{rev.comment}”</p>
                  <p className="text-xs font-semibold text-[#E8D5B5] mt-3">{rev.customerName}</p>
                </article>
              ))}
            </div>
          </section>
        );

      case 'faq':
        return (
          <section key="faq" className="py-16 bg-[#080808] border-t border-white/8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8 text-center">
                <p className="font-engraved text-xs uppercase tracking-[0.22em] text-[#D4AF37]">
                  Dúvidas Frequentes
                </p>
                <h2 className="font-display text-3xl font-semibold text-[#F8F5EF] mt-1">
                  Transparência em Cada Etapa
                </h2>
              </div>
              <div className="divide-y divide-white/10 border-y border-white/10">
                {[...published.faq]
                  .sort((a, b) => a.order - b.order)
                  .map((item) => {
                    const isOpen = openFaqId === item.id;
                    return (
                      <div key={item.id}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                          aria-expanded={isOpen}
                          className="w-full py-4 flex items-center justify-between gap-4 text-left"
                        >
                          <span className="font-medium text-sm text-[#F8F5EF]">{item.question}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#D4AF37] shrink-0 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="pb-4 text-sm text-[#9D978C] leading-relaxed">
                            {item.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div ref={pageRootRef} className="flex-1 flex flex-col w-full min-w-0">
      {orderedSections.map((sec) => renderSection(sec.id))}
      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
