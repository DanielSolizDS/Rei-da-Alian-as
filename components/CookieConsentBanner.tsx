import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { localKvRepo } from '../repositories';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';

export const CookieConsentBanner: React.FC = () => {
  const { published } = useSiteConfigStore();
  const [visible, setVisible] = useState(false);

  const hasTrackingConfigured = published.integrations.some(
    (i) =>
      ['google_analytics', 'google_tag_manager', 'meta_pixel'].includes(i.id) &&
      (i.status === 'configured' || i.status === 'verified')
  );

  useEffect(() => {
    if (!hasTrackingConfigured) return;
    const consent = localKvRepo.get<{ decided: boolean; analytics: boolean } | null>(
      'tracking_consent',
      null
    );
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, [hasTrackingConfigured]);

  if (!visible || !hasTrackingConfigured) return null;

  const saveDecision = (analytics: boolean) => {
    localKvRepo.set('tracking_consent', {
      decided: true,
      analytics,
      decidedAt: new Date().toISOString(),
    });
    setVisible(false);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-40 bg-[#121216] border border-white/15 shadow-2xl rounded-lg p-4 no-print">
      <p className="text-xs font-semibold text-[#F5F2EB]">Preferências de privacidade e medição</p>
      <p className="text-xs text-[#9D978C] mt-1 leading-relaxed">
        Utilizamos armazenamento local essencial para sua sacola e favoritos. Ferramentas de análise só
        são ativadas mediante sua autorização.{' '}
        <Link to="/politica-de-privacidade" className="underline text-[#C5A059]">
          Política de Privacidade
        </Link>
        .
      </p>
      <div className="mt-3 flex items-center gap-2 justify-end">
        <button
          type="button"
          onClick={() => saveDecision(false)}
          className="px-3 py-1.5 text-xs font-medium border border-white/15 rounded text-[#F5F2EB] hover:bg-white/5"
        >
          Apenas essenciais
        </button>
        <button
          type="button"
          onClick={() => saveDecision(true)}
          className="px-3 py-1.5 text-xs font-semibold bg-[#C5A059] text-[#0B0B0D] rounded hover:bg-[#E5D5BC]"
        >
          Aceitar medição
        </button>
      </div>
    </div>
  );
};
