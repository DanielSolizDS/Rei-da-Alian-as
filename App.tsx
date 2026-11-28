import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ToastContainer } from './components/ToastContainer';
import { StorefrontLayout } from './layouts/StorefrontLayout';
import { CatalogPage } from './pages/CatalogPage';
import { ConfiguratorPage } from './pages/ConfiguratorPage';
import { HomePage } from './pages/HomePage';
import { AboutPage, CollectionsPage, LegalPage, SupportPage } from './pages/InstitutionalPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { QuoteCheckoutPage } from './pages/QuoteCheckoutPage';
import { SizeGuidePage } from './pages/SizeGuidePage';

const AdminPage = React.lazy(() => import('./pages/AdminPage'));
const Router = import.meta.env.BASE_URL === '/' ? BrowserRouter : HashRouter;
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

export function App() {
  return (
    Router
    ScrollToTop
    Routes
    Route path="/admin" element={
      Suspense fallback={
        div className="min-h-screen bg-[#141414] text-[#E5D5BC] flex items-center justify-center text-xs uppercase tracking-widest"
        Carregando painel administrativo...
        /div
      /Suspense
      AdminPage
    /Route
    Route element=
      StorefrontLayout
    /
      Route path="/" element=
        HomePage
      /Route
      Route path="/catalogo" element=
        CatalogPage
      /Route
      Route path="/produto/:slug" element=
        ProductDetailPage
      /Route
      Route path="/personalizar" element=
        ConfiguratorPage
      /Route
      Route path="/guia-de-medidas" element=
        SizeGuidePage
      /Route
      Route path="/orcamento" element=
        QuoteCheckoutPage
      /Route
      Route path="/colecoes" element=
        CollectionsPage
      /Route
      Route path="/sobre-nos" element=
        AboutPage
      /Route
      Route path="/atendimento" element=
        SupportPage
      /Route
      Route path="/politica-de-privacidade" element=
        LegalPage type="privacy"
      /Route
      Route path="/termos-de-uso" element=
        LegalPage type="terms"
      /Route
      Route path="/trocas-e-devolucoes" element=
        LegalPage type="exchange"
      /Route
    /Route
    Route path="*" element=
      Navigate to="/" replace
    /Route
    /Routes
    ToastContainer
    /Router
  );
}

export default App;
