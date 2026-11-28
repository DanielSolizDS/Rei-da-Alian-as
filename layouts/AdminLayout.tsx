import React, { useState } from 'react';
import {
  BarChart3,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Coins,
  CreditCard,
  DatabaseBackup,
  ExternalLink,
  FileText,
  FolderKanban,
  Gem,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Moon,
  Package,
  Palette,
  Plug,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  TicketPercent,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { useAdminStore } from '../stores/useAdminStore';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { useToastStore } from '../stores/useToastStore';

export type AdminTabId =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'collections'
  | 'customizations'
  | 'quotes'
  | 'customers'
  | 'orders'
  | 'stock'
  | 'gold_pricing'
  | 'media'
  | 'banners'
  | 'visual_editor'
  | 'finance'
  | 'payments'
  | 'coupons'
  | 'reviews'
  | 'reports'
  | 'integrations'
  | 'settings'
  | 'backup';

interface NavGroup {
  label: string;
  items: Array<{
    id: AdminTabId;
    label: string;
    icon: React.FC<{ className?: string }>;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Visão Geral',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Catálogo',
    items: [
      { id: 'products', label: 'Produtos', icon: Gem },
      { id: 'categories', label: 'Categorias', icon: FolderKanban },
      { id: 'collections', label: 'Coleções', icon: Layers },
      { id: 'customizations', label: 'Personalizações', icon: SlidersHorizontal },
      { id: 'gold_pricing', label: 'Precificação Ouro', icon: Calculator },
    ],
  },
  {
    label: 'Comercial & CRM',
    items: [
      { id: 'quotes', label: 'Orçamentos / CRM', icon: FileText },
      { id: 'customers', label: 'Clientes', icon: Users },
      { id: 'orders', label: 'Pedidos', icon: ShoppingBag },
      { id: 'stock', label: 'Estoque', icon: Warehouse },
    ],
  },
  {
    label: 'Conteúdo & Vitrine',
    items: [
      { id: 'media', label: 'Central de Mídia', icon: ImageIcon },
      { id: 'banners', label: 'Banners', icon: Package },
      { id: 'visual_editor', label: 'Editor Visual', icon: Palette },
    ],
  },
  {
    label: 'Operação & Sistema',
    items: [
      { id: 'finance', label: 'Financeiro', icon: Coins },
      { id: 'payments', label: 'Pagamentos (MP)', icon: CreditCard },
      { id: 'coupons', label: 'Cupons', icon: TicketPercent },
      { id: 'reviews', label: 'Avaliações', icon: MessageSquareQuote },
      { id: 'reports', label: 'Relatórios & IA', icon: BarChart3 },
      { id: 'integrations', label: 'Integrações', icon: Plug },
      { id: 'settings', label: 'Configurações', icon: Settings },
      { id: 'backup', label: 'Backup & Exportação', icon: DatabaseBackup },
    ],
  },
];

interface AdminLayoutProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeTab,
  onSelectTab,
  children,
}) => {
  const { authToken, authMode, setAuthSession, quotes } = useAdminStore();
  const { storefrontTheme, setStorefrontTheme } = useSiteConfigStore();
  const { addToast } = useToastStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const newQuotesCount = quotes.filter((q) => q.status === 'Novo').length;

  const activeItemLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Painel';

  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    setAuthSession(null, null);
  };

  const renderNavContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#141414] text-[#F8F5EE]">
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        {(!collapsed || isMobile) && (
          <div className="min-w-0">
            <BrandLogo variant="light" compact />
          </div>
        )}
        {!isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded text-[#E5D5BC] hover:bg-white/10 transition-colors"
            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded text-[#E5D5BC] hover:bg-white/10"
            aria-label="Fechar menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#C5A059]/80">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      if (isMobile) setMobileOpen(false);
                    }}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded text-xs transition-colors ${
                      active
                        ? 'bg-[#C5A059] text-[#141414] font-semibold'
                        : 'text-[#E5D5BC] hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      {(!collapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {(!collapsed || isMobile) &&
                      item.id === 'quotes' &&
                      newQuotesCount > 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono-tabular ${
                            active
                              ? 'bg-[#141414] text-[#F8F5EE]'
                              : 'bg-[#C5A059]/20 text-[#C5A059]'
                          }`}
                        >
                          {newQuotesCount}
                        </span>
                      )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 shrink-0 space-y-1.5">
        <Link
          to="/"
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded text-xs text-[#E5D5BC] hover:bg-white/10 hover:text-white transition-colors"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Ver Vitrine Pública</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded text-xs text-red-300 hover:bg-red-950/50 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sair do Painel</span>}
        </button>
      </div>
    </div>
  );

  const mobileQuickTabs: Array<{ id: AdminTabId; label: string }> = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'products', label: 'Produtos' },
    { id: 'quotes', label: 'Orçamentos' },
    { id: 'orders', label: 'Pedidos' },
    { id: 'gold_pricing', label: 'Ouro' },
    { id: 'visual_editor', label: 'Editor Visual' },
    { id: 'media', label: 'Mídia' },
    { id: 'settings', label: 'Configurações' },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F8F5EE] flex text-[#141414]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl">{renderNavContent(true)}</div>
          <div
            className="flex-1 bg-[#141414]/60"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 w-full flex flex-col">
        <header className="bg-white border-b border-[#141414]/10 sticky top-0 z-30">
          <div className="h-14 sm:h-16 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded border border-[#141414]/15 text-[#141414] shrink-0"
                aria-label="Abrir menu administrativo"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="text-xs text-[#666666] flex items-center gap-1.5 min-w-0">
                <span className="hidden sm:inline shrink-0">Administração</span>
                <span className="hidden sm:inline shrink-0">/</span>
                <span className="font-semibold text-[#141414] truncate">
                  {activeItemLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 text-[11px]">
              <div
                className="inline-flex items-center bg-[#F8F5EE] border border-[#141414]/15 rounded p-0.5"
                title="Alterar cor da vitrine (Noturno ou Claro)"
              >
                <button
                  type="button"
                  onClick={() => {
                    setStorefrontTheme('dark', true);
                    addToast({ type: 'info', title: 'Site definido para Modo Noturno' });
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                    storefrontTheme === 'dark'
                      ? 'bg-[#141414] text-[#E5D5BC]'
                      : 'text-[#666666] hover:text-[#141414]'
                  }`}
                >
                  <Moon className="w-3 h-3" />
                  <span className="hidden sm:inline">Noturno</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStorefrontTheme('light', true);
                    addToast({ type: 'info', title: 'Site definido para Modo Claro' });
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                    storefrontTheme === 'light'
                      ? 'bg-[#C5A059] text-[#141414] font-semibold'
                      : 'text-[#666666] hover:text-[#141414]'
                  }`}
                >
                  <Sun className="w-3 h-3" />
                  <span className="hidden sm:inline">Claro</span>
                </button>
              </div>
              <span className="hidden md:inline text-[#666666]">
                {authMode === 'server_verified'
                  ? 'Sessão Verificada (Servidor)'
                  : 'Modo Local (MVP)'}
              </span>
              <Link
                to="/"
                className="h-8 sm:h-9 inline-flex items-center gap-1.5 px-2.5 sm:px-3 rounded border border-[#141414]/15 hover:bg-[#F8F5EE] font-medium whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#96743B]" />
                <span>Vitrine</span>
              </Link>
            </div>
          </div>

          {/* Mobile Quick Module Rail — Cleanly Accessible on Phone Screens */}
          <div className="lg:hidden border-t border-[#141414]/10 bg-[#FAF8F4] px-3 py-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 min-w-max">
              {mobileQuickTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectTab(tab.id)}
                    className={`h-7 px-2.5 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#141414] text-[#E5D5BC] font-semibold'
                        : 'bg-white border border-[#141414]/12 text-[#141414]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="h-7 px-2.5 rounded text-[11px] font-medium whitespace-nowrap bg-[#C5A059]/20 border border-[#C5A059]/50 text-[#141414]"
              >
                + Todos (21)
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0 w-full p-3.5 sm:p-6 lg:p-8 max-w-[1440px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
