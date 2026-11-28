import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Heart,
  Menu,
  MessageCircle,
  Moon,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { CookieConsentBanner } from '../components/CookieConsentBanner';
import { SmoothScrollProvider } from '../components/motion/SmoothScrollProvider';
import { QuoteBagDrawer } from '../components/QuoteBagDrawer';
import { WhatsAppFloat } from '../components/WhatsAppFloat';
import {
  OFFICIAL_INSTAGRAM_HANDLE,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_PHONE_DISPLAY,
} from '../config/seedData';
import { useCartStore } from '../stores/useCartStore';
import { useCatalogStore } from '../stores/useCatalogStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { formatBRL } from '../utils/formatters';
import { sanitizeExternalUrl } from '../utils/validation';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

const InstagramGlyph: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export const StorefrontLayout: React.FC = () => {
  const { published, storefrontTheme, setStorefrontTheme } = useSiteConfigStore();
  const { items, favorites, setBagOpen } = useCartStore();
  const { products } = useCatalogStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [favDrawerOpen, setFavDrawerOpen] = useState(false);
  const [topBarDismissed, setTopBarDismissed] = useState(false);
  const [topBarIndex, setTopBarIndex] = useState(0);

  const bagCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  const directWaUrl = buildWhatsAppUrl(
    published.company.whatsappNumber,
    buildWhatsAppMessage({ source: 'float' })
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!published.showTopBar || published.topBarMessages.length <= 1) return;
    const timer = setInterval(() => {
      setTopBarIndex((prev) => (prev + 1) % published.topBarMessages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [published.showTopBar, published.topBarMessages.length]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/catalogo?busca=${encodeURIComponent(q)}` : '/catalogo');
  };

  // Standardized top-left navigation tabs across PC & Mobile
  const navItems = [
    { label: 'Início', to: '/' },
    { label: 'Catálogo', to: '/catalogo' },
    { label: 'Casamento', to: '/catalogo?categoria=aliancas-de-casamento' },
    { label: 'Noivado', to: '/catalogo?categoria=aliancas-de-noivado' },
    { label: 'Personalizar', to: '/personalizar' },
    { label: 'Coleções', to: '/colecoes' },
    { label: 'Guia de Medidas', to: '/guia-de-medidas' },
    { label: 'Sobre Nós', to: '/sobre-nos' },
    { label: 'Atendimento', to: '/atendimento' },
  ];

  const isNavItemActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    return (
      location.pathname + location.search === to ||
      (to === '/catalogo' && location.pathname === '/catalogo' && !location.search)
    );
  };

  const instagramHref =
    sanitizeExternalUrl(published.company.instagramUrl) || OFFICIAL_INSTAGRAM_URL;
  const instagramHandle = published.company.instagramHandle || OFFICIAL_INSTAGRAM_HANDLE;

  return (
    <SmoothScrollProvider>
      <div
        data-store-theme={storefrontTheme}
        className="storefront-shell min-h-screen overflow-x-clip flex flex-col bg-[#080808] text-[#F8F5EF] transition-colors duration-200"
      >
        {/* CSS Scroll-Driven Golden Progress Hairline */}
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-gradient-to-r from-[#9A7820] via-[#D4AF37] to-[#E8D5B5] css-scroll-progress-bar pointer-events-none no-print"
        />
      {/* Slim Architectural Top Bar */}
      {published.showTopBar && !topBarDismissed && published.topBarMessages.length > 0 && (
        <div className="bg-[#070709] border-b border-white/8 text-[#E5D5BC] text-[10px] sm:text-[11px] tracking-[0.14em] uppercase h-8 sm:h-9 px-8 flex items-center justify-center relative no-print">
          <div className="flex items-center gap-3 truncate max-w-2xl text-center">
            <span className="truncate">
              {published.topBarMessages[topBarIndex % published.topBarMessages.length]}
            </span>
            {directWaUrl && (
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 text-[#C5A059] hover:text-white underline underline-offset-4 whitespace-nowrap"
              >
                WhatsApp
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={() => setTopBarDismissed(true)}
            aria-label="Fechar aviso superior"
            className="absolute right-2.5 p-1 text-[#9D978C] hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Unified Architectural Two-Tier Header — Zero Overlap on PC & Mobile */}
      <header
        className={`sticky top-0 z-40 transition-all duration-200 border-b no-print ${
          scrolled
            ? 'bg-[#0B0B0D]/95 backdrop-blur-xl border-white/12 shadow-[0_12px_40px_rgba(0,0,0,0.6)]'
            : 'bg-[#0B0B0D]/90 backdrop-blur-md border-white/8'
        }`}
      >
        {/* Row 1: Brand Identity (Left) + Utility Controls (Right) */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              className="md:hidden h-8 w-8 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded border border-white/12 bg-white/[0.04] text-[#F5F2EB] hover:border-[#C5A059] shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <Link
              to="/"
              aria-label="Rei das Alianças — Início"
              className="shrink-0 inline-flex items-center"
            >
              <BrandLogo variant={storefrontTheme === 'light' ? 'dark' : 'light'} compact />
            </Link>

            <span className="hidden xl:inline-flex items-center gap-2 pl-3 ml-1 border-l border-white/12 text-[10px] uppercase tracking-[0.18em] text-[#9D978C] whitespace-nowrap">
              Ouro 18K · Atelier Sob Medida
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setStorefrontTheme(storefrontTheme === 'dark' ? 'light' : 'dark')}
              aria-label={
                storefrontTheme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo noturno'
              }
              title={
                storefrontTheme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Noturno'
              }
              className="h-8 sm:h-9 px-2 sm:px-2.5 inline-flex items-center justify-center gap-1.5 rounded border border-white/15 bg-white/[0.04] text-[11px] font-medium text-[#E5D5BC] hover:border-[#C5A059] hover:text-[#C5A059] transition-colors whitespace-nowrap shrink-0"
            >
              {storefrontTheme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span className="hidden sm:inline">Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span className="hidden sm:inline">Noturno</span>
                </>
              )}
            </button>

            {directWaUrl && (
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex h-9 items-center gap-1.5 px-3 rounded bg-[#C5A059]/12 border border-[#C5A059]/40 text-[11px] font-medium text-[#E5D5BC] hover:bg-[#C5A059] hover:text-[#0B0B0D] transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span className="font-mono-tabular">{OFFICIAL_PHONE_DISPLAY}</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Pesquisar alianças"
              className="h-8 w-8 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded border border-white/12 bg-white/[0.04] text-[#F5F2EB]/85 hover:border-[#C5A059] hover:text-[#C5A059] transition-colors shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setFavDrawerOpen(true)}
              aria-label={`Favoritos (${favorites.length})`}
              className="relative h-8 w-8 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded border border-white/12 bg-white/[0.04] text-[#F5F2EB]/85 hover:border-[#C5A059] hover:text-[#C5A059] transition-colors shrink-0"
            >
              <Heart className="w-4 h-4" />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#C5A059] text-[#0B0B0D] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {favorites.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`Sacola de orçamento (${bagCount})`}
              className="relative h-8 sm:h-9 inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 border border-white/15 bg-white/[0.04] rounded text-xs font-medium text-[#F5F2EB] hover:border-[#C5A059] hover:text-[#C5A059] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Sacola</span>
              <span className="font-mono-tabular text-[11px] text-[#C5A059]">({bagCount})</span>
            </button>
            <Link
              to="/admin"
              title="Painel Administrativo"
              aria-label="Painel Administrativo"
              className="hidden lg:inline-flex h-9 items-center gap-1.5 px-2.5 rounded border border-white/12 bg-white/[0.04] text-[11px] font-medium text-[#9D978C] hover:border-[#C5A059] hover:text-[#C5A059] transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>
          </div>
        </div>

        {/* Row 2: Unified Top-Left Navigation Rail & Connected Channels (PC + Celular) */}
        <div className="border-t border-white/8 bg-[#0B0B0D]/88">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-10 sm:h-11 flex items-center justify-between gap-4">
            <nav
              aria-label="Navegação principal"
              className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-1 min-w-0"
            >
              {navItems.map((item) => {
                const isActive = isNavItemActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`h-7 sm:h-8 px-2.5 sm:px-3 inline-flex items-center rounded text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.11em] whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'bg-[#C5A059] text-[#0B0B0D] font-semibold'
                        : 'text-[#F5F2EB]/80 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {instagramHref && (
              <div className="hidden xl:flex items-center shrink-0 pl-4 border-l border-white/10 text-[11px]">
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#E5D5BC]/80 hover:text-[#C5A059] transition-colors whitespace-nowrap"
                >
                  <InstagramGlyph className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>{instagramHandle}</span>
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-white/10 bg-[#121216] px-4 py-3">
            <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex items-center gap-2">
              <Search className="w-4 h-4 text-[#9D978C] shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por modelo, referência (ex: RDA-CL-001), ouro ou acabamento..."
                autoFocus
                className="flex-1 text-sm bg-transparent focus:outline-none text-[#F5F2EB] placeholder:text-[#9D978C]"
              />
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold bg-[#C5A059] text-[#0B0B0D] rounded hover:bg-[#E5D5BC]"
              >
                Buscar
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Fechar busca"
                className="p-1.5 text-[#9D978C] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col w-full min-w-0">
        <Outlet />
      </main>

      {/* Standardized Architectural Footer */}
      <footer className="bg-[#070709] text-[#F5F2EB] border-t border-white/10 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          <div className="space-y-3">
            <BrandLogo variant={storefrontTheme === 'light' ? 'dark' : 'light'} showSlogan />
            <p className="text-xs text-[#9D978C] leading-relaxed">
              {published.institutional.historyText}
            </p>
          </div>

          <div>
            <h3 className="font-engraved text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A059] mb-3.5">
              Catálogos &amp; Atelier
            </h3>
            <ul className="space-y-2.5 text-xs text-[#E5D5BC]/80">
              <li><Link to="/catalogo" className="hover:text-white transition-colors">Catálogo Completo</Link></li>
              <li><Link to="/colecoes" className="hover:text-white transition-colors">Coleções Especiais</Link></li>
              <li><Link to="/personalizar" className="hover:text-white transition-colors">Configurador Sob Medida</Link></li>
              <li><Link to="/guia-de-medidas" className="hover:text-white transition-colors">Guia de Medidas e Aros</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-engraved text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A059] mb-3.5">
              Canais Oficiais
            </h3>
            <ul className="space-y-2.5 text-xs text-[#E5D5BC]/80">
              <li>{published.company.businessHours}</li>
              <li className="font-mono-tabular text-[#F5F2EB]">
                WhatsApp: {published.company.phone || OFFICIAL_PHONE_DISPLAY}
              </li>
              {directWaUrl && (
                <li>
                  <a
                    href={directWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#C5A059] hover:text-white font-medium"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Conversar pelo WhatsApp
                  </a>
                </li>
              )}
              {instagramHref && (
                <li>
                  <a
                    href={instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#E5D5BC] hover:text-[#C5A059]"
                  >
                    <InstagramGlyph className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Instagram {instagramHandle}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="font-engraved text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A059] mb-3.5">
              Institucional &amp; Gestão
            </h3>
            <ul className="space-y-2.5 text-xs text-[#E5D5BC]/80">
              <li><Link to="/sobre-nos" className="hover:text-white transition-colors">Sobre Nós</Link></li>
              <li><Link to="/politica-de-privacidade" className="hover:text-white transition-colors">Privacidade</Link></li>
              <li><Link to="/termos-de-uso" className="hover:text-white transition-colors">Termos de Uso</Link></li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-[#C5A059] hover:text-white transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Painel Administrativo
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/8 py-4 px-4 text-center text-[11px] text-[#9D978C]">
          © {new Date().getFullYear()} {published.brandName}. Todos os direitos reservados.
        </div>
      </footer>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu mobile"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex no-print"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 bg-[#121216] border-r border-white/10 h-full p-6 flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <BrandLogo variant={storefrontTheme === 'light' ? 'dark' : 'light'} compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="p-1 text-[#9D978C] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="mt-5 flex flex-col gap-1.5 flex-1 overflow-y-auto">
              {[
                ...navItems,
                { label: 'Painel Administrativo', to: '/admin' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center justify-between py-2.5 text-sm font-medium text-[#F5F2EB] border-b border-white/8 hover:text-[#C5A059]"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#C5A059]" />
                </Link>
              ))}
            </nav>
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => setStorefrontTheme(storefrontTheme === 'dark' ? 'light' : 'dark')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-white/15 text-[#F5F2EB] rounded text-xs font-medium hover:border-[#C5A059]"
              >
                {storefrontTheme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#C5A059]" />
                    Mudar para Modo Claro
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#C5A059]" />
                    Mudar para Modo Noturno
                  </>
                )}
              </button>
              {directWaUrl && (
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#C5A059] text-[#0B0B0D] rounded text-xs font-semibold"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp {OFFICIAL_PHONE_DISPLAY}
                </a>
              )}
              {instagramHref && (
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 border border-white/15 text-[#E5D5BC] rounded text-xs"
                >
                  <InstagramGlyph className="w-3.5 h-3.5 text-[#C5A059]" />
                  {instagramHandle}
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Favorites Slide-over */}
      {favDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Meus favoritos"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end no-print"
          onClick={() => setFavDrawerOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-[#121216] border-l border-white/10 h-full p-6 flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">Favoritos</h2>
              <button
                type="button"
                onClick={() => setFavDrawerOpen(false)}
                aria-label="Fechar favoritos"
                className="p-1 text-[#9D978C] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {favoriteProducts.length === 0 ? (
                <p className="text-xs text-[#9D978C] py-10 text-center">
                  Você ainda não salvou alianças nos favoritos.
                </p>
              ) : (
                favoriteProducts.map((p) => (
                  <Link
                    key={p.id}
                    to={`/produto/${p.slug}`}
                    onClick={() => setFavDrawerOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded border border-white/10 bg-white/[0.02] hover:border-[#C5A059]"
                  >
                    <img
                      src={p.images[0]?.url}
                      alt={p.name}
                      className="w-14 h-14 object-cover rounded bg-[#1A1A1F]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#F5F2EB] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#9D978C]">
                        {p.goldColor} · {p.widthMm}mm
                      </p>
                      <p className="text-xs font-semibold text-[#C5A059] mt-0.5 tabular-nums">
                        {p.price !== null ? formatBRL(p.promotionalPrice ?? p.price) : 'Sob consulta'}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <QuoteBagDrawer />
      <WhatsAppFloat />
      <CookieConsentBanner />
    </div>
    </SmoothScrollProvider>
  );
};
