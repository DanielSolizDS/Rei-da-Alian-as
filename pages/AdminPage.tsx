import React, { useState } from 'react';
import { AdminAuthGate } from '../features/admin/AdminAuthGate';
import { DashboardModule } from '../features/admin/DashboardModule';
import {
  BackupRestoreModule,
  CouponsReviewsModule,
  FinancePaymentsModule,
  GoldPricingModule,
  IntegrationsSettingsModule,
  ReportsAiModule,
} from '../features/admin/FinancePricingModule';
import { MediaCenterModule } from '../features/admin/MediaCenterModule';
import {
  CustomersModule,
  OrdersModule,
  StockModule,
} from '../features/admin/OrdersStockModule';
import { ProductsModule } from '../features/admin/ProductsModule';
import { QuotesCrmModule } from '../features/admin/QuotesCrmModule';
import {
  CategoriesCollectionsModule,
  CustomizationsModule,
  VisualEditorModule,
} from '../features/admin/VisualEditorModule';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { AdminLayout, AdminTabId } from '../layouts/AdminLayout';

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTabId>('dashboard');

  useDocumentMeta({
    title: 'Painel Administrativo | Rei das Alianças',
    description:
      'Gestão de catálogo, orçamentos, pedidos, precificação do ouro e editor visual.',
    noIndex: true,
  });

  const renderModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardModule
            onNavigateTab={(tab) => setActiveTab(tab as AdminTabId)}
          />
        );
      case 'products':
        return <ProductsModule />;
      case 'categories':
        return <CategoriesCollectionsModule mode="categories" />;
      case 'collections':
        return <CategoriesCollectionsModule mode="collections" />;
      case 'customizations':
        return <CustomizationsModule />;
      case 'quotes':
        return <QuotesCrmModule />;
      case 'customers':
        return <CustomersModule />;
      case 'orders':
        return <OrdersModule />;
      case 'stock':
        return <StockModule />;
      case 'gold_pricing':
        return <GoldPricingModule />;
      case 'media':
        return <MediaCenterModule />;
      case 'banners':
        return <VisualEditorModule initialSubTab="banners" />;
      case 'visual_editor':
        return <VisualEditorModule initialSubTab="visual" />;
      case 'finance':
        return <FinancePaymentsModule tab="finance" />;
      case 'payments':
        return <FinancePaymentsModule tab="payments" />;
      case 'coupons':
        return <CouponsReviewsModule mode="coupons" />;
      case 'reviews':
        return <CouponsReviewsModule mode="reviews" />;
      case 'reports':
        return <ReportsAiModule />;
      case 'integrations':
        return <IntegrationsSettingsModule tab="integrations" />;
      case 'settings':
        return <IntegrationsSettingsModule tab="settings" />;
      case 'backup':
        return <BackupRestoreModule />;
      default:
        return (
          <DashboardModule
            onNavigateTab={(tab) => setActiveTab(tab as AdminTabId)}
          />
        );
    }
  };

  return (
    <AdminAuthGate>
      <AdminLayout activeTab={activeTab} onSelectTab={setActiveTab}>
        {renderModule()}
      </AdminLayout>
    </AdminAuthGate>
  );
};

export default AdminPage;
