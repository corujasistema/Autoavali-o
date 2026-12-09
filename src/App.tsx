import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, History, Lock, Mail, Phone } from 'lucide-react';
import {
  ActiveTab,
  INSTITUTIONAL_CONTACT,
  PORTAL_FOLDERS,
  buildFormRanking,
  extractGoogleResourceId,
  matchLiveFormsToPortal,
  sanitizeActiveTab,
} from './utils/portalLogic';
import {
  getCachedAccessToken,
  initGoogleAuth,
  signInWithGoogleForms,
  signOutGoogleForms,
} from './services/googleFormsAuth';
import {
  fetchSingleGoogleFormById,
  listAndSyncUserGoogleForms,
  type LiveGoogleFormRecord,
} from './services/googleFormsApi';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { DocumentAnalyzer } from './components/DocumentAnalyzer';
import { HistoricalResponses } from './components/HistoricalResponses';
import { FaetecLogo } from './components/FaetecLogo';
import { FormPhotoCard } from './components/FormPhotoCard';
import { FormRankingSection } from './components/FormRankingSection';
import { AdminPasswordModal } from './components/AdminPasswordModal';
import { AdminPanel } from './components/AdminPanel';

const LEGACY_CLICKS_STORAGE_KEY = 'faeterj_cpa_form_clicks_v1';
const CLICKS_STORAGE_KEY = 'faeterj_cpa_form_clicks_v2';
const ADMIN_SESSION_KEY = 'faeterj_cpa_admin_auth_v1';

function readAdminSession(): boolean {
  try {
    return window.localStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

function readStoredClicks(): Record<string, number> {
  try {
    if (window.localStorage.getItem(LEGACY_CLICKS_STORAGE_KEY) !== null) {
      window.localStorage.removeItem(LEGACY_CLICKS_STORAGE_KEY);
    }
    const raw = window.localStorage.getItem(CLICKS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('forms');
  const [localClicks, setLocalClicks] = useState<Record<string, number>>(() =>
    readStoredClicks()
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() =>
    readAdminSession()
  );
  const [isAdminViewOpen, setIsAdminViewOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  // Live Google Forms state (access token kept strictly in-memory inside googleFormsAuth.ts)
  const [connectedEmail, setConnectedEmail] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedLabel, setLastSyncedLabel] = useState<string | null>(null);
  const [discoveredForms, setDiscoveredForms] = useState<LiveGoogleFormRecord[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setActiveTab(sanitizeActiveTab(params.get('tab')));
  }, []);

  const syncGoogleForms = useCallback(async (accessToken: string) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const folderIds = PORTAL_FOLDERS.map((f) => f.folderId);
      const forms = await listAndSyncUserGoogleForms(accessToken, folderIds);
      setDiscoveredForms(forms);
      setLastSyncedLabel(
        new Date().toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
        setConnectedEmail(null);
        setSyncError('Sua sessão do Google expirou. Entre novamente para atualizar os formulários.');
      } else {
        setSyncError(
          err instanceof Error
            ? err.message
            : 'Não foi possível sincronizar seus formulários do Google.'
        );
      }
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setConnectedEmail(user.email || user.displayName || 'Conta Google');
        void syncGoogleForms(token);
      },
      () => {
        setConnectedEmail(null);
      }
    );
    return unsubscribe;
  }, [syncGoogleForms]);

  const handleConnectGoogle = async () => {
    setIsConnecting(true);
    setSyncError(null);
    try {
      const session = await signInWithGoogleForms();
      setConnectedEmail(
        session.user.email || session.user.displayName || 'Conta Google'
      );
      await syncGoogleForms(session.accessToken);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setSyncError('Login cancelado antes de concluir a conexão.');
      } else if (code === 'auth/popup-blocked') {
        setSyncError('O navegador bloqueou a janela de login do Google. Permita pop-ups e tente novamente.');
      } else {
        setSyncError(
          err instanceof Error
            ? err.message
            : 'Não foi possível entrar com sua conta Google.'
        );
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleRefreshGoogle = async () => {
    const token = getCachedAccessToken();
    if (!token) {
      setConnectedEmail(null);
      setSyncError('Sua sessão expirou. Clique em "Entrar com o Google" para reconectar.');
      return;
    }
    await syncGoogleForms(token);
  };

  const handleDisconnectGoogle = async () => {
    await signOutGoogleForms();
    setConnectedEmail(null);
    setDiscoveredForms([]);
    setLastSyncedLabel(null);
    setSyncError(null);
  };

  const handleLookupForm = async (input: string) => {
    const token = getCachedAccessToken();
    if (!token) {
      setSyncError('Entre com sua conta Google para consultar um formulário por ID.');
      return;
    }
    const extracted = extractGoogleResourceId(input);
    if (!extracted) {
      setSyncError('Informe um link de edição válido (/forms/d/ID/edit) ou o ID do formulário.');
      return;
    }
    setSyncError(null);
    try {
      const record = await fetchSingleGoogleFormById(token, extracted);
      setDiscoveredForms((prev) => {
        const filtered = prev.filter((item) => item.formId !== record.formId);
        return [record, ...filtered];
      });
      setLastSyncedLabel(
        new Date().toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
        setConnectedEmail(null);
        setSyncError('Sua sessão do Google expirou. Entre novamente.');
      } else {
        setSyncError('Não foi possível consultar esse formulário. Verifique se você usou o ID de edição e tem permissão de acesso.');
      }
    }
  };

  const satisfactionForms = useMemo(
    () => PORTAL_FOLDERS.filter((item) => item.category === 'form'),
    []
  );

  const liveCountsById = useMemo(
    () =>
      discoveredForms.length > 0
        ? matchLiveFormsToPortal(PORTAL_FOLDERS, discoveredForms)
        : undefined,
    [discoveredForms]
  );

  const ranking = useMemo(
    () => buildFormRanking(PORTAL_FOLDERS, localClicks, undefined, liveCountsById),
    [localClicks, liveCountsById]
  );

  const handleTrackFormClick = (formId: string) => {
    setLocalClicks((prev) => {
      const next = { ...prev, [formId]: (prev[formId] ?? 0) + 1 };
      try {
        window.localStorage.setItem(CLICKS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors in restricted browsing modes
      }
      return next;
    });
  };

  const scrollToForms = () => {
    setActiveTab('forms');
    requestAnimationFrame(() => {
      document.getElementById('formularios-satisfacao')?.scrollIntoView({
        behavior: 'smooth',
      });
    });
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[#f8f9ff] text-[#0b1c30]"
    >
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setIsAdminViewOpen(false);
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onRespondNow={() => {
          setIsAdminViewOpen(false);
          scrollToForms();
        }}
      />

      <main className="flex-1 w-full">
        {isAdminViewOpen && isAdminAuthenticated ? (
          <AdminPanel
            onBackToPortal={() => {
              setIsAdminViewOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLogout={() => {
              setIsAdminAuthenticated(false);
              setIsAdminViewOpen(false);
              try {
                window.localStorage.removeItem(ADMIN_SESSION_KEY);
              } catch {
                // Ignore storage errors
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
        {activeTab === 'forms' && (
          <>
            {/* Band 1: Full-width Dark Institutional Hero Banner (mirroring reference site) */}
            <section
              aria-labelledby="hero-title"
              className="relative overflow-hidden bg-[#0b1c30] text-white"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(144, 168, 255, 0.14) 1px, transparent 1px), linear-gradient(160deg, #00236f 0%, #0b1c30 62%, #071221 100%)',
                backgroundSize: '24px 24px, 100% 100%',
              }}
            >
              <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 md:py-20 text-center flex flex-col items-center space-y-5">
                <FaetecLogo variant="light" size="lg" showTagline />

                <div className="space-y-1.5 pt-2">
                  <h1
                    id="hero-title"
                    style={{ textWrap: 'balance' }}
                    className="font-display text-3xl sm:text-5xl md:text-[54px] md:leading-[1.08] font-extrabold tracking-tight text-white"
                  >
                    Autoavaliação Institucional
                  </h1>
                  <p className="font-display text-xl sm:text-3xl font-bold tracking-tight text-[#dce1ff]">
                    FAETERJ-Rio
                  </p>
                </div>

                <p className="inline-flex items-center gap-2 font-mono text-sm sm:text-lg font-medium text-[#89f5e7] tabular-nums">
                  <Calendar
                    className="w-4 h-4 sm:w-5 sm:h-5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{INSTITUTIONAL_CONTACT.campaignPeriod}</span>
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={scrollToForms}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-white text-[#00236f] text-sm font-bold hover:bg-[#eff4ff] transition-colors shadow-[0_8px_24px_-4px_rgba(0,0,0,0.35)] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                  >
                    <span>Acessar Formulários</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('history');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl border border-white/35 bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                  >
                    <History className="w-4 h-4" aria-hidden="true" />
                    <span>Respostas Anteriores</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Band 2: Civic Blue Institutional Notice Band */}
            <section
              aria-label="Aviso institucional da CPA"
              className="w-full bg-[#215aba] text-white border-y border-[#1e3a8a]/40"
            >
              <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-9 text-center space-y-2.5">
                <p className="text-sm sm:text-base md:text-[17px] leading-relaxed font-medium text-white/95">
                  A Comissão Própria de Avaliação – CPA – da FAETERJ-Rio, instituída através de Portaria da Direção Geral da IES, de acordo com o artigo 11, da Lei nº 10.861/2004, tem a função de ser o órgão de coordenação, condução, articulação do processo interno de avaliação institucional, de orientação, de sistematização e de prestação de informações.
                </p>
                <p className="text-sm sm:text-base font-bold text-[#dce9ff]">
                  Obrigatório o uso do e-mail institucional (@faeterj-rio.edu.br) ao preencher o formulário.
                </p>
              </div>
            </section>

            {/* Band 3: Comissão Própria de Avaliação — SINAES Legal Basis */}
            <section
              aria-labelledby="cpa-heading"
              className="w-full bg-[#eff4ff] border-b border-[#c5c5d3]/70"
            >
              <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-5">
                <div className="text-center space-y-1.5">
                  <p className="text-xs font-semibold text-[#215aba]">
                    Lei nº 10.861/2004 · SINAES / INEP
                  </p>
                  <h2
                    id="cpa-heading"
                    className="font-display text-2xl sm:text-3xl font-bold text-[#00236f]"
                  >
                    Comissão Própria de Avaliação
                  </h2>
                </div>

                <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-6 sm:p-8 space-y-4">
                  <p className="text-sm sm:text-base text-[#0b1c30] leading-relaxed">
                    Nos termos do artigo 11 da Lei nº 10.861/2004, a qual institui o Sistema Nacional de Avaliação da Educação Superior (Sinaes), toda instituição concernente ao nível educacional em pauta, pública ou privada, constituirá Comissão Permanente de Avaliação (CPA), com as atribuições de conduzir os processos de avaliação internos da instituição, bem como de sistematizar e prestar as informações solicitadas pelo Instituto Nacional de Estudos e Pesquisas Educacionais Anísio Teixeira (Inep). Aquela obedecerá às seguintes diretrizes:
                  </p>

                  <ul className="space-y-3 pt-2 border-t border-[#c5c5d3]/50 text-sm sm:text-[15px] text-[#444651] leading-relaxed">
                    <li className="flex items-start gap-3">
                      <span className="font-display font-bold text-[#00236f] shrink-0">
                        I –
                      </span>
                      <span>
                        constituição por ato do dirigente máximo da instituição de ensino superior, ou por previsão no seu próprio estatuto ou regimento, assegurada a participação de todos os segmentos da comunidade universitária e da sociedade civil organizada, e vedada a composição que privilegie a maioria absoluta de um dos segmentos;
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="font-display font-bold text-[#00236f] shrink-0">
                        II –
                      </span>
                      <span>
                        atuação autônoma em relação a conselhos e demais órgãos colegiados existentes na instituição de educação superior.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Band 4: Os 4 Formulários de Satisfação (Photo-Led Grid) */}
            <section
              id="formularios-satisfacao"
              aria-labelledby="forms-grid-title"
              className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8"
            >
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <p className="text-xs font-semibold text-[#215aba]">
                  4 Instrumentos Oficiais · Google Forms
                </p>
                <h2
                  id="forms-grid-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-[#0b1c30]"
                >
                  Formulários de Satisfação
                </h2>
                <p className="text-sm sm:text-base text-[#444651]">
                  Selecione o seu segmento abaixo para responder à pesquisa de autoavaliação.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {satisfactionForms.map((formItem) => (
                  <FormPhotoCard
                    key={formItem.id}
                    item={formItem}
                    onRespondClick={handleTrackFormClick}
                  />
                ))}
              </div>
            </section>

            {/* Band 5: Ranking of Most-Answered Satisfaction Forms */}
            <FormRankingSection
              entries={ranking.entries}
              grandTotal={ranking.grandTotal}
              liveMatchedCount={ranking.liveMatchedCount}
              connectedEmail={connectedEmail}
              isConnecting={isConnecting}
              isSyncing={isSyncing}
              syncError={syncError}
              lastSyncedLabel={lastSyncedLabel}
              discoveredForms={discoveredForms}
              onConnectGoogle={handleConnectGoogle}
              onRefreshGoogle={handleRefreshGoogle}
              onDisconnectGoogle={handleDisconnectGoogle}
              onLookupForm={handleLookupForm}
              onRespondClick={handleTrackFormClick}
            />
          </>
        )}

        {activeTab === 'history' && (
          <div className="w-full max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-10 pb-24 md:pb-14">
            <HistoricalResponses
              onGoToAnalyzer={() => {
                setActiveTab('analyzer');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {activeTab === 'analyzer' && (
          <div className="w-full max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-10 pb-24 md:pb-14">
            <DocumentAnalyzer
              externalFile={null}
              onClearExternalFile={() => undefined}
            />
          </div>
        )}
          </>
        )}
      </main>

      {/* Civic Blue Institutional Footer */}
      <footer className="bg-[#215aba] text-white py-6 pb-20 md:pb-6 border-t border-[#1e3a8a]/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
            <a
              href={`mailto:${INSTITUTIONAL_CONTACT.email}`}
              className="inline-flex items-center gap-2 font-medium text-white hover:text-[#dce9ff] underline-offset-4 hover:underline"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Email: {INSTITUTIONAL_CONTACT.email}</span>
            </a>
            <a
              href={INSTITUTIONAL_CONTACT.phoneHref}
              className="inline-flex items-center gap-2 font-medium text-white hover:text-[#dce9ff] tabular-nums"
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Telefone: {INSTITUTIONAL_CONTACT.phoneDisplay}</span>
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-4">
            <p className="text-xs text-[#dce9ff] text-center sm:text-right">
              FAETEC · FAETERJ-Rio · Governo do Estado do Rio de Janeiro
            </p>
            <button
              type="button"
              onClick={() => {
                if (isAdminAuthenticated) {
                  setIsAdminViewOpen(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  setIsAdminModalOpen(true);
                }
              }}
              aria-label="Abrir painel administrativo"
              className="inline-flex items-center gap-1 text-xs text-[#dce9ff]/85 hover:text-white transition-colors underline-offset-4 hover:underline cursor-pointer"
            >
              <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </footer>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setIsAdminViewOpen(false);
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <AdminPasswordModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onAuthenticated={() => {
          setIsAdminAuthenticated(true);
          setIsAdminModalOpen(false);
          setIsAdminViewOpen(true);
          try {
            window.localStorage.setItem(ADMIN_SESSION_KEY, 'true');
          } catch {
            // Ignore storage errors
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
