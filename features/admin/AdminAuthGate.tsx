import React, { useEffect, useState } from 'react';
import { Lock, ShieldAlert, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { fetchServerCapabilities } from '../../services/apiServices';
import { useAdminStore } from '../../stores/useAdminStore';

interface AdminAuthGateProps {
  children: React.ReactNode;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({ children }) => {
  const { authToken, authMode, setAuthSession } = useAdminStore();
  const [loading, setLoading] = useState(true);
  const [serverOnline, setServerOnline] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchServerCapabilities().then((caps) => {
      if (!mounted) return;
      setServerOnline(caps.serverOnline);
      setEnvConfigured(caps.adminPasscodeFromEnv);
      setClaimed(caps.adminPasscodeClaimed);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (authMode !== null && (authMode === 'local_demo' || authToken)) {
    return <>{children}</>;
  }

  const handleServerClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (passcode.length < 6) {
      setErrorMsg('Defina uma senha com pelo menos 6 caracteres.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setErrorMsg('As senhas digitadas não coincidem.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setErrorMsg(data.error || 'Falha ao cadastrar senha administrativa.');
        return;
      }
      setAuthSession(data.token, 'server_verified');
    } catch {
      setErrorMsg('Erro de comunicação com o servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleServerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setErrorMsg(data.error || 'Senha inválida.');
        return;
      }
      setAuthSession(data.token, 'server_verified');
    } catch {
      setErrorMsg('Erro de comunicação com o servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white text-[#141414] rounded-lg p-7 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo />
          <h1 className="font-display text-2xl font-semibold text-[#141414] mt-4">
            Acesso Administrativo
          </h1>
          <p className="text-xs text-[#666666] mt-1">
            Painel de gestão do catálogo, orçamentos e identidade visual
          </p>
        </div>

        <div className="p-3.5 rounded bg-[#F8F5EE] border border-[#C5A059]/45 text-[11px] text-[#141414] leading-relaxed flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-[#96743B] shrink-0 mt-0.5" />
          <div>
            <strong>Aviso de Arquitetura (MVP Local):</strong> Autenticação local no navegador é
            destinada apenas a demonstração e configuração local, não substituindo autenticação
            multifator e controle de acesso em banco compartilhado para operação pública.
          </div>
        </div>

        {loading ? (
          <p className="text-xs text-center text-[#666666] py-6">Verificando servidor...</p>
        ) : serverOnline ? (
          envConfigured || claimed ? (
            <form onSubmit={handleServerLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#141414] mb-1">
                  Senha administrativa do servidor
                </label>
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Digite sua senha de acesso"
                  className="w-full border border-[#141414]/15 rounded px-3 py-2.5 text-sm"
                  required
                />
              </div>
              {errorMsg && <p className="text-xs text-red-700">{errorMsg}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#141414] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#96743B] disabled:opacity-50"
              >
                <Lock className="w-3.5 h-3.5" />
                {submitting ? 'Validando...' : 'Entrar no Painel'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleServerClaim} className="space-y-4">
              <p className="text-xs text-[#666666] leading-relaxed">
                Primeiro acesso detectado: defina uma senha administrativa (armazenada com hash{' '}
                <code className="font-mono-tabular">scrypt</code> em memória do servidor nesta
                sessão, ou configure <code className="font-mono-tabular">ADMIN_PASSCODE</code> nos
                Secrets).
              </p>
              <div>
                <label className="block text-xs font-medium text-[#141414] mb-1">
                  Criar senha administrativa
                </label>
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full border border-[#141414]/15 rounded px-3 py-2.5 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141414] mb-1">
                  Confirmar senha
                </label>
                <input
                  type="password"
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="Repita a senha"
                  className="w-full border border-[#141414]/15 rounded px-3 py-2.5 text-sm"
                  required
                />
              </div>
              {errorMsg && <p className="text-xs text-red-700">{errorMsg}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#141414] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#96743B] disabled:opacity-50"
              >
                <UserCheck className="w-3.5 h-3.5" />
                {submitting ? 'Registrando...' : 'Definir Senha e Acessar'}
              </button>
            </form>
          )
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[#666666]">
              Servidor backend não detectado neste contexto estático. Você pode entrar no modo de
              demonstração local (dados armazenados exclusivamente no seu navegador).
            </p>
            <button
              type="button"
              onClick={() => setAuthSession(null, 'local_demo')}
              className="w-full py-3 bg-[#141414] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#96743B]"
            >
              Entrar em Modo Demonstração Local
            </button>
          </div>
        )}

        <div className="pt-3 border-t border-[#141414]/10 text-[11px] text-[#666666] flex items-center justify-between">
          <span>Perfis futuros: Proprietário · Admin · Vendedor · Editor</span>
          <Link to="/" className="text-[#96743B] hover:underline font-medium">
            Voltar à vitrine
          </Link>
        </div>
      </div>
    </div>
  );
};
