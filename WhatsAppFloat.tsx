import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export const WhatsAppFloat: React.FC = () => {
  const { published } = useSiteConfigStore();

  const waMessage = buildWhatsAppMessage({ source: 'float' });
  const targetNumber = published.company.whatsappNumber || '5511952070845';
  const waUrl = buildWhatsAppUrl(targetNumber, waMessage);

  if (!waUrl) return null;

  return (
    <div className="fixed bottom-5 right-5 z-30 no-print">
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar com especialista no WhatsApp (11) 95207-0845"
        className="group flex items-center gap-2.5 bg-[#C5A059] text-[#0B0B0D] border border-[#E5D5BC]/50 px-4 py-3 rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.6)] hover:bg-[#E5D5BC] transition-all duration-200"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden md:inline text-xs font-semibold tracking-wide whitespace-nowrap">
          WhatsApp (11) 95207-0845
        </span>
      </a>
    </div>
  );
};
