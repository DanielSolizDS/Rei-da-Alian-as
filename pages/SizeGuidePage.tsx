import React, { useState } from 'react';
import { AlertTriangle, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import {
  BRAZILIAN_RING_SIZES,
  findRingSizeByCircumference,
  findRingSizeByDiameter,
} from '../utils/ringSizing';

export const SizeGuidePage: React.FC = () => {
  const { published } = useSiteConfigStore();
  const [mode, setMode] = useState<'circumference' | 'diameter'>('circumference');
  const [inputValue, setInputValue] = useState<string>('56');

  useDocumentMeta({
    title: `Guia de Medidas e Tabela de Aros | ${published.brandName}`,
    description:
      'Aprenda como descobrir o tamanho ideal do aro da sua aliança pela circunferência do dedo ou diâmetro interno.',
  });

  const numeric = Number.parseFloat(inputValue.replace(',', '.'));
  const matched =
    mode === 'circumference'
      ? findRingSizeByCircumference(numeric)
      : findRingSizeByDiameter(numeric);

  return (
    <div className="w-full min-w-0 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12 space-y-8 sm:space-y-12">
      <div className="border-b border-white/10 pb-6 sm:pb-8">
        <p className="font-engraved text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#C5A059] font-medium">
          Precisão Antes da Fabricação
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F2EB] mt-1">
          Guia de Medidas e Aros
        </h1>
        <p className="text-xs sm:text-sm text-[#9D978C] mt-2 max-w-2xl leading-relaxed">
          Utilize nossa calculadora interativa e a tabela padrão brasileira para estimar seu aro com
          segurança.
        </p>
      </div>

      {/* Warning Notice */}
      <div className="bg-[#121216] border border-[#C5A059]/40 rounded-lg p-4 sm:p-5 flex items-start gap-3.5">
        <AlertTriangle className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
        <div className="text-xs text-[#9D978C] leading-relaxed space-y-1">
          <p className="font-semibold text-[#E5D5BC]">
            Aviso importante sobre precisão e telas de celular
          </p>
          <p>
            Não utilizamos a tela do celular como régua pois diferentes aparelhos possuem densidades
            de pixels distintas sem calibração física confiável. Medições caseiras podem apresentar
            pequenas variações em razão de temperatura, horário do dia ou largura da aliança.{' '}
            <strong className="text-[#F5F2EB]">
              Recomendamos sempre a confirmação presencial em aneleira profissional antes de iniciar
              a fabricação.
            </strong>
          </p>
        </div>
      </div>

      {/* Interactive Calculator + SVG Diagrams */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-5 min-w-0 bg-[#121216] border border-white/10 rounded-lg p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-[#C5A059]" />
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Calculadora de Aro
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-[#19191F] rounded">
            <button
              type="button"
              onClick={() => {
                setMode('circumference');
                setInputValue('56');
              }}
              className={`py-2 text-xs font-medium rounded transition-colors ${
                mode === 'circumference'
                  ? 'bg-[#C5A059] text-[#0B0B0D] font-semibold'
                  : 'text-[#9D978C] hover:text-[#F5F2EB]'
              }`}
            >
              Por Circunferência
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('diameter');
                setInputValue('17.8');
              }}
              className={`py-2 text-xs font-medium rounded transition-colors ${
                mode === 'diameter'
                  ? 'bg-[#C5A059] text-[#0B0B0D] font-semibold'
                  : 'text-[#9D978C] hover:text-[#F5F2EB]'
              }`}
            >
              Por Diâmetro Interno
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#E5D5BC] mb-1.5">
              {mode === 'circumference'
                ? 'Medida da circunferência do dedo (em mm, ex: 56)'
                : 'Medida do diâmetro interno de um anel seu (em mm, ex: 17.8)'}
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full border border-white/15 bg-[#19191F] text-[#F5F2EB] rounded px-3 py-2.5 text-sm font-mono-tabular focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <div className="p-4 rounded-md bg-[#19191F] border border-[#C5A059]/30 text-center">
            {matched ? (
              <>
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#C5A059]">
                  Aro Brasileiro Estimado
                </span>
                <p className="font-display text-5xl font-semibold text-[#E5D5BC] mt-1 tabular-nums">
                  {matched.aroBR}
                </p>
                <p className="text-xs text-[#9D978C] mt-2 tabular-nums">
                  Referência: {matched.circumferenceMm} mm circunferência · {matched.diameterMm} mm
                  diâmetro interno
                </p>
              </>
            ) : (
              <p className="text-xs text-[#9D978C]">
                Informe uma medida válida ({mode === 'circumference' ? '48 a 77 mm' : '15 a 25 mm'}).
              </p>
            )}
          </div>

          <Link
            to="/personalizar"
            className="block text-center w-full py-3 px-4 bg-[#C5A059] text-[#0B0B0D] text-xs font-semibold uppercase tracking-[0.14em] rounded hover:bg-[#E5D5BC] transition-colors"
          >
            Usar esta medida no Configurador
          </Link>
        </div>

        <div className="lg:col-span-7 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
          <div className="bg-[#121216] border border-white/10 rounded-lg p-6">
            <svg viewBox="0 0 220 120" className="w-full h-28 mb-4" aria-hidden="true">
              <rect x="20" y="48" width="140" height="24" rx="12" fill="#2A2620" stroke="#C5A059" strokeWidth="1.5" />
              <path d="M75 45 L75 75" stroke="#E5D5BC" strokeWidth="2" strokeDasharray="3 2" />
              <path d="M120 45 L120 75" stroke="#E5D5BC" strokeWidth="2" strokeDasharray="3 2" />
              <line x1="75" y1="92" x2="120" y2="92" stroke="#C5A059" strokeWidth="1.5" />
              <text x="97" y="108" textAnchor="middle" fontSize="10" fill="#CFC9BE">Fita ao redor da base</text>
            </svg>
            <h3 className="font-display text-xl font-semibold text-[#F5F2EB]">
              Método 1: Circunferência
            </h3>
            <ol className="mt-2.5 space-y-1.5 text-xs text-[#9D978C] list-decimal list-inside leading-relaxed">
              <li>Enrole uma tira de papel firme (sem apertar demais) na base do dedo anelar.</li>
              <li>Marque o ponto exato onde as extremidades se encontram.</li>
              <li>Meça o comprimento em uma régua física milimetrada (ex: 5,6 cm = 56 mm).</li>
            </ol>
          </div>

          <div className="bg-[#121216] border border-white/10 rounded-lg p-6">
            <svg viewBox="0 0 220 120" className="w-full h-28 mb-4" aria-hidden="true">
              <circle cx="110" cy="55" r="34" fill="none" stroke="#C5A059" strokeWidth="6" />
              <line x1="79" y1="55" x2="141" y2="55" stroke="#E5D5BC" strokeWidth="1.5" />
              <circle cx="79" cy="55" r="2.5" fill="#E5D5BC" />
              <circle cx="141" cy="55" r="2.5" fill="#E5D5BC" />
              <text x="110" y="108" textAnchor="middle" fontSize="10" fill="#CFC9BE">Apenas parte interna</text>
            </svg>
            <h3 className="font-display text-xl font-semibold text-[#F5F2EB]">
              Método 2: Diâmetro Interno
            </h3>
            <ol className="mt-2.5 space-y-1.5 text-xs text-[#9D978C] list-decimal list-inside leading-relaxed">
              <li>Escolha um anel confortável que já sirva perfeitamente no dedo desejado.</li>
              <li>Meça com régua ou paquímetro somente a abertura interna, sem incluir a borda metálica.</li>
              <li>Converta em milímetros na calculadora ao lado.</li>
            </ol>
          </div>

          <div className="sm:col-span-2 bg-[#121216] border border-white/10 rounded-lg p-6">
            <h3 className="font-display text-xl font-semibold text-[#F5F2EB]">
              Recomendações Importantes de Medição
            </h3>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#9D978C] leading-relaxed">
              <li>• Meça ao final da tarde, quando os dedos não estão nem contraídos pelo frio nem inchados pelo calor.</li>
              <li>• Alianças mais largas (6mm a 8mm) costumam exigir meio número ou 1 número acima de anéis finos.</li>
              <li>• Verifique se a aliança passa confortavelmente pela articulação do dedo.</li>
              <li>• Em caso de dúvida entre dois números, informe no orçamento para orientação do atelier.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Brazilian Ring Size Table */}
      <div className="bg-[#121216] border border-white/10 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10">
          <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
            Tabela Oficial de Aros (Padrão Brasil)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#19191F] text-[#9D978C] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Aro BR</th>
                <th className="py-3 px-4">Circunferência (mm)</th>
                <th className="py-3 px-4">Diâmetro Interno (mm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 tabular-nums text-[#F5F2EB]">
              {BRAZILIAN_RING_SIZES.map((row) => (
                <tr
                  key={row.aroBR}
                  className={
                    matched?.aroBR === row.aroBR
                      ? 'bg-[#C5A059]/20 text-[#E5D5BC] font-semibold'
                      : 'hover:bg-white/5'
                  }
                >
                  <td className="py-2.5 px-4">{row.aroBR}</td>
                  <td className="py-2.5 px-4">{row.circumferenceMm.toFixed(1)} mm</td>
                  <td className="py-2.5 px-4">{row.diameterMm.toFixed(1)} mm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
