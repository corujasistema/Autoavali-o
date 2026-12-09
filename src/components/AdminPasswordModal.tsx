import React, { useEffect, useRef, useState } from 'react';
import { Lock, X, AlertCircle } from 'lucide-react';
import { ADMIN_PASSWORD } from '../utils/adminAnalytics';

interface AdminPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}

export const AdminPasswordModal: React.FC<AdminPasswordModalProps> = ({
  isOpen,
  onClose,
  onAuthenticated,
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPassword('');
      setError(null);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setError(null);
      setPassword('');
      onAuthenticated();
    } else {
      setError('Senha incorreta. Tente novamente.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b1c30]/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#c5c5d3] rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,35,111,0.3)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#eff4ff] border-b border-[#c5c5d3]/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#00236f] text-white flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="admin-modal-title"
                className="font-display text-base font-bold text-[#00236f]"
              >
                Acesso Administrativo
              </h2>
              <p className="text-xs text-[#444651]">
                Autoavaliação Institucional FAETERJ-Rio 2026
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de login administrativo"
            className="min-h-[38px] min-w-[38px] rounded-xl border border-[#c5c5d3] bg-white text-[#444651] hover:text-[#00236f] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-password-input"
              className="block text-sm font-semibold text-[#0b1c30]"
            >
              Senha da CPA
            </label>
            <input
              ref={inputRef}
              id="admin-password-input"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Digite a senha de acesso"
              autoComplete="current-password"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#c5c5d3] bg-white text-sm text-[#0b1c30] placeholder:text-[#757682] focus:outline-none focus:ring-2 focus:ring-[#215aba]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3 rounded-xl bg-[#fff4f4] border border-[#ba1a1a]/30 text-xs text-[#7f1d1d]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-[#ba1a1a]" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[#c5c5d3] bg-white text-xs sm:text-sm font-semibold text-[#444651] hover:bg-[#f8f9ff] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#00236f] text-white text-xs sm:text-sm font-semibold hover:bg-[#1e3a8a] transition-colors cursor-pointer"
            >
              Entrar no Painel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
