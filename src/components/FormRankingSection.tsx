import React, { useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  Trophy,
} from 'lucide-react';
import type { FormRankingEntry } from '../utils/portalLogic';
import type { LiveGoogleFormRecord } from '../services/googleFormsApi';

interface FormRankingSectionProps {
  entries: FormRankingEntry[];
  grandTotal: number;
  liveMatchedCount: number;
  connectedEmail: string | null;
  isConnecting: boolean;
  isSyncing: boolean;
  syncError: string | null;
  lastSyncedLabel: string | null;
  discoveredForms: LiveGoogleFormRecord[];
  onConnectGoogle: () => void;
  onRefreshGoogle: () => void;
  onDisconnectGoogle: () => void;
  onLookupForm: (input: string) => Promise<void>;
  onRespondClick: (formId: string) => void;
}

const GoogleGIcon: React.FC = () => (
  <svg
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    className="w-4 h-4 shrink-0"
    aria-hidden="true"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
    <path fill="none" d="M0 0h48v48H0z" />
  </svg>
);

export const FormRankingSection: React.FC<FormRankingSectionProps> = ({
  entries,
  grandTotal,
  liveMatchedCount,
  connectedEmail,
  isConnecting,
  isSyncing,
  syncError,
  lastSyncedLabel,
  discoveredForms,
  onConnectGoogle,
  onRefreshGoogle,
  onDisconnectGoogle,
  onLookupForm,
  onRespondClick,
}) => {
  const [showAccountForms, setShowAccountForms] = useState(true);
  const [lookupInput, setLookupInput] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim() || isLookingUp) return;
    setIsLookingUp(true);
    try {
      await onLookupForm(lookupInput.trim());
      setLookupInput('');
    } finally {
      setIsLookingUp(false);
    }
  };

  return (
    <section
      id="ranking-formularios"
      aria-labelledby="ranking-title"
      className="w-full bg-[#eff4ff] border-t border-[#c5c5d3]/70"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#215aba]">
              {liveMatchedCount > 0
                ? 'Dados reais sincronizados · Google Forms'
                : 'Participação da Comunidade'}
            </p>
            <h2
              id="ranking-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#00236f]"
            >
              Ranking dos Formulários Mais Respondidos
            </h2>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-[#444651]">
              {liveMatchedCount > 0 && lastSyncedLabel
                ? `Atualizado às ${lastSyncedLabel}`
                : 'Total acumulado'}
            </p>
            <p className="font-display text-2xl font-extrabold text-[#00236f] tabular-nums">
              {grandTotal.toLocaleString('pt-BR')} respostas
            </p>
          </div>
        </div>

        {/* Optional Google Forms connection bar */}
        <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {!connectedEmail ? (
            <>
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-semibold text-[#0b1c30]">
                  Sincronizar com sua conta do Google Forms
                </p>
                <p className="text-xs text-[#444651]">
                  Entre com seu e-mail Google para listar seus formulários e atualizar o ranking com as respostas reais.
                </p>
              </div>
              <button
                type="button"
                onClick={onConnectGoogle}
                disabled={isConnecting}
                className="inline-flex items-center justify-center gap-2.5 min-h-[42px] px-4 py-2 rounded-lg border border-[#747775] bg-white text-[#1f1f1f] text-sm font-medium hover:bg-[#f8f9fa] active:bg-[#f1f3f4] transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.08)] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#215aba] focus-visible:outline-offset-2"
              >
                {isConnecting ? (
                  <Loader2
                    className="w-4 h-4 animate-spin text-[#00236f]"
                    aria-hidden="true"
                  />
                ) : (
                  <GoogleGIcon />
                )}
                <span>
                  {isConnecting ? 'Conectando...' : 'Entrar com o Google'}
                </span>
              </button>
            </>
          ) : (
            <>
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-semibold text-[#0b1c30] truncate">
                  Conectado como {connectedEmail}
                </p>
                <p className="text-xs text-[#444651] tabular-nums">
                  {isSyncing
                    ? 'Buscando seus formulários e contando respostas...'
                    : `${discoveredForms.length} ${discoveredForms.length === 1 ? 'formulário encontrado' : 'formulários encontrados'} · ${liveMatchedCount} de 4 vinculados ao ranking`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onRefreshGoogle}
                  disabled={isSyncing}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#c5c5d3] bg-white text-xs font-semibold text-[#00236f] hover:bg-[#eff4ff] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Atualizar</span>
                </button>
                <button
                  type="button"
                  onClick={onDisconnectGoogle}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#c5c5d3] bg-white text-xs font-semibold text-[#444651] hover:bg-[#f8f9ff] hover:text-[#ba1a1a] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sair</span>
                </button>
              </div>
            </>
          )}
        </div>

        {syncError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#fff4f4] border border-[#ba1a1a]/30 text-xs sm:text-sm text-[#7f1d1d]"
          >
            <AlertCircle
              className="w-4 h-4 shrink-0 mt-0.5 text-[#ba1a1a]"
              aria-hidden="true"
            />
            <span>{syncError}</span>
          </div>
        )}

        {/* Single-elevation ranking container with hairline row dividers */}
        <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl overflow-hidden divide-y divide-[#c5c5d3]/60">
          {entries.map((entry) => {
            const isLeader = entry.rank === 1;
            const barColorClass =
              entry.rank === 1
                ? 'bg-[#00236f]'
                : entry.rank === 2
                  ? 'bg-[#215aba]'
                  : entry.rank === 3
                    ? 'bg-[#0d9488]'
                    : 'bg-[#64748b]';

            return (
              <div
                key={entry.form.id}
                className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-[#f8f9ff] transition-colors"
              >
                {/* Rank Position */}
                <div className="flex items-center gap-3.5 sm:w-16 shrink-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-display text-sm font-extrabold tabular-nums ${
                      isLeader
                        ? 'bg-[#00236f] text-white'
                        : 'bg-[#eff4ff] text-[#00236f]'
                    }`}
                    aria-label={`${entry.rank}º lugar`}
                  >
                    {isLeader ? (
                      <Trophy className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      `${entry.rank}º`
                    )}
                  </div>
                  <span className="sm:hidden font-display text-base font-bold text-[#0b1c30]">
                    {entry.form.shortLabel}
                  </span>
                </div>

                {/* Label + Progress Bar */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="hidden sm:block font-display text-base sm:text-lg font-bold text-[#0b1c30] truncate">
                        {entry.rank}º · {entry.form.shortLabel}
                      </h3>
                      <p className="text-xs text-[#444651]">
                        {entry.form.audience}
                        {entry.isLive
                          ? ' · Contagem real do Google Forms'
                          : entry.localClicks > 0
                            ? ` · +${entry.localClicks} ${entry.localClicks === 1 ? 'acesso hoje' : 'acessos hoje'}`
                            : ''}
                      </p>
                    </div>

                    <p className="text-sm font-semibold text-[#0b1c30] tabular-nums shrink-0">
                      {entry.totalResponses.toLocaleString('pt-BR')} respostas{' '}
                      <span className="text-xs font-medium text-[#444651]">
                        ({entry.sharePercent}%)
                      </span>
                    </p>
                  </div>

                  {/* Clean proportional progress track */}
                  <div
                    className="w-full h-2.5 rounded-full bg-[#e5eeff] overflow-hidden"
                    role="progressbar"
                    aria-valuenow={entry.sharePercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Participação de ${entry.form.shortLabel}: ${entry.sharePercent}%`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColorClass}`}
                      style={{ width: `${entry.barPercent}%` }}
                    />
                  </div>
                </div>

                {/* Direct Action */}
                <a
                  href={entry.form.formUrl || entry.form.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onRespondClick(entry.form.id)}
                  aria-label={`Responder formulário ${entry.form.shortLabel}`}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-[#c5c5d3] bg-white text-xs font-semibold text-[#00236f] hover:bg-[#eff4ff] hover:border-[#215aba] transition-colors whitespace-nowrap shrink-0 self-stretch sm:self-center"
                >
                  <span>Responder</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            );
          })}
        </div>

        {/* All Google Forms found in the signed-in account */}
        {connectedEmail && (
          <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAccountForms((prev) => !prev)}
              className="w-full px-4 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#f8f9ff] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileSpreadsheet
                  className="w-4 h-4 text-[#00236f] shrink-0"
                  aria-hidden="true"
                />
                <span className="font-display text-sm sm:text-base font-bold text-[#0b1c30] truncate">
                  Seus formulários no Google Forms ({discoveredForms.length})
                </span>
              </div>
              <span className="text-xs font-semibold text-[#215aba] shrink-0">
                {showAccountForms ? 'Ocultar' : 'Exibir'}
              </span>
            </button>

            {showAccountForms && (
              <div className="border-t border-[#c5c5d3]/60">
                {/* Manual lookup by edit URL or Form ID */}
                <form
                  onSubmit={handleLookupSubmit}
                  className="p-4 sm:px-6 bg-[#f8f9ff] border-b border-[#c5c5d3]/60 flex flex-col sm:flex-row gap-2.5"
                >
                  <label htmlFor="lookup-form-input" className="sr-only">
                    Consultar formulário por link de edição ou ID
                  </label>
                  <input
                    id="lookup-form-input"
                    type="text"
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    placeholder="Cole o link de edição (/forms/d/ID/edit) ou ID de um formulário..."
                    className="flex-1 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#c5c5d3] bg-white text-xs sm:text-sm text-[#0b1c30] placeholder:text-[#757682] focus:outline-2 focus:outline-[#215aba]"
                  />
                  <button
                    type="submit"
                    disabled={isLookingUp || !lookupInput.trim()}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#00236f] text-white text-xs font-semibold hover:bg-[#1e3a8a] transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                  >
                    {isLookingUp ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Search className="w-3.5 h-3.5" />
                    )}
                    <span>Consultar ID</span>
                  </button>
                </form>

                {isSyncing && discoveredForms.length === 0 ? (
                  <div className="p-6 text-center text-sm text-[#444651] flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#00236f]" />
                    <span>Carregando formulários da sua conta...</span>
                  </div>
                ) : discoveredForms.length === 0 ? (
                  <p className="p-6 text-center text-sm text-[#444651]">
                    Nenhum formulário do Google Forms foi encontrado nesta conta. Você pode colar o link de edição acima para consultar diretamente.
                  </p>
                ) : (
                  <div className="divide-y divide-[#c5c5d3]/60">
                    {[...discoveredForms]
                      .sort(
                        (a, b) => (b.responseCount ?? -1) - (a.responseCount ?? -1)
                      )
                      .map((form) => (
                        <div
                          key={form.formId}
                          className="px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[#f8f9ff]"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-sm font-semibold text-[#0b1c30] truncate">
                              {form.title}
                            </p>
                            <p className="text-xs text-[#444651] tabular-nums">
                              {form.questionCount}{' '}
                              {form.questionCount === 1
                                ? 'pergunta'
                                : 'perguntas'}
                              {form.responseError
                                ? ` · ${form.responseError}`
                                : ''}
                            </p>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                            <span className="text-sm font-bold text-[#00236f] tabular-nums">
                              {form.responseCount !== null
                                ? `${form.responseCount.toLocaleString('pt-BR')} ${form.responseCount === 1 ? 'resposta' : 'respostas'}`
                                : 'Indisponível'}
                            </span>
                            {form.webViewLink && (
                              <a
                                href={form.webViewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#215aba] hover:text-[#00236f] underline-offset-4 hover:underline whitespace-nowrap"
                              >
                                <span>Abrir</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <p className="text-xs text-[#444651]">
          {liveMatchedCount === 4
            ? 'Todas as contagens acima refletem as respostas reais lidas diretamente da sua conta do Google Forms.'
            : liveMatchedCount > 0
              ? `${liveMatchedCount} formulário(s) com contagem real do Google Forms; os demais exibem a base de referência do último ciclo consolidado da CPA.`
              : 'Base de referência do último ciclo consolidado da CPA somada aos acessos registrados neste navegador. Conecte sua conta Google acima para consultar respostas reais.'}
        </p>
      </div>
    </section>
  );
};
