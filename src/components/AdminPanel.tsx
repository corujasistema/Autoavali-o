import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BarChart3,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileDown,
  Loader2,
  LogOut,
  MessageSquareText,
  RefreshCw,
  Search,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  ADMIN_SHEET_CONFIGS,
  REPORT_INSTITUTIONAL_TITLE,
  normalizeGoogleSheetsCsvUrl,
  parseAndAnalyzeCsv,
  type AdminFormKey,
  type AnalyzedFormDataset,
  type AnalyzedQuestion,
} from '../utils/adminAnalytics';
import { normalizeSearchText } from '../utils/portalLogic';
import { exportFormReportToDocx } from '../utils/exportDocxReport';

const LEGACY_URL_KEYS = [
  'faeterj_cpa_admin_csv_urls_v1',
  'faeterj_cpa_admin_csv_urls_v2',
];
const CUSTOM_URLS_STORAGE_KEY = 'faeterj_cpa_admin_csv_urls_v3';

function readStoredUrls(): Partial<Record<AdminFormKey, string>> {
  try {
    // Limpa URLs antigas salvas em versões anteriores na primeira carga
    for (const key of LEGACY_URL_KEYS) {
      if (window.localStorage.getItem(key) !== null) {
        window.localStorage.removeItem(key);
      }
    }
    const raw = window.localStorage.getItem(CUSTOM_URLS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

interface AdminPanelProps {
  onBackToPortal: () => void;
  onLogout: () => void;
}

const QuestionChartCard: React.FC<{ question: AnalyzedQuestion }> = ({
  question,
}) => {
  const maxCount = Math.max(1, ...question.options.map((o) => o.count));

  return (
    <article className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#0b1c30] leading-snug">
            {question.label}
          </h4>
          <p className="text-xs text-[#444651] tabular-nums">
            {question.validResponses}{' '}
            {question.validResponses === 1 ? 'resposta válida' : 'respostas válidas'}
            {question.isMultiSelect
              ? ' · Múltipla escolha (itens separados por vírgula)'
              : ''}
          </p>
        </div>

        {question.averageScore !== null && (
          <div className="shrink-0 text-left sm:text-right">
            <p className="text-[11px] font-medium text-[#444651]">Média (1–5)</p>
            <p className="font-display text-lg font-extrabold text-[#00236f] tabular-nums">
              {question.averageScore.toFixed(2).replace('.', ',')}
            </p>
          </div>
        )}
      </div>

      {question.options.length === 0 ? (
        <p className="text-xs text-[#757682] italic py-2">
          Nenhuma resposta registrada para esta pergunta até o momento.
        </p>
      ) : (
        <div className="space-y-2.5">
          {question.options.map((opt) => {
            const widthPct = Math.max(
              opt.count > 0 ? 4 : 0,
              Math.round((opt.count / maxCount) * 100)
            );
            const barColor =
              opt.numericScore === 5
                ? 'bg-[#00236f]'
                : opt.numericScore === 4
                  ? 'bg-[#215aba]'
                  : opt.numericScore === 3
                    ? 'bg-[#0d9488]'
                    : opt.numericScore === 2
                      ? 'bg-[#b45309]'
                      : opt.numericScore === 1
                        ? 'bg-[#ba1a1a]'
                        : 'bg-[#215aba]';

            return (
              <div key={opt.label} className="space-y-1">
                <div className="flex items-baseline justify-between gap-3 text-xs">
                  <span className="text-[#0b1c30] font-medium break-words">
                    {opt.label}
                  </span>
                  <span className="text-[#444651] font-semibold tabular-nums shrink-0">
                    {opt.count.toLocaleString('pt-BR')} ({opt.percent}%)
                  </span>
                </div>
                <div
                  className="w-full h-2.5 rounded-full bg-[#e5eeff] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={opt.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${opt.label}: ${opt.percent}%`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  onBackToPortal,
  onLogout,
}) => {
  const [activeFormKey, setActiveFormKey] = useState<AdminFormKey>('discentes');
  const [customUrls, setCustomUrls] = useState<
    Partial<Record<AdminFormKey, string>>
  >(() => readStoredUrls());
  const [urlDrafts, setUrlDrafts] = useState<Record<AdminFormKey, string>>(
    () => {
      const stored = readStoredUrls();
      return {
        tecnico: stored.tecnico ?? ADMIN_SHEET_CONFIGS[0].defaultCsvUrl,
        discentes: stored.discentes ?? ADMIN_SHEET_CONFIGS[1].defaultCsvUrl,
        docentes: stored.docentes ?? ADMIN_SHEET_CONFIGS[2].defaultCsvUrl,
        egressos: stored.egressos ?? ADMIN_SHEET_CONFIGS[3].defaultCsvUrl,
      };
    }
  );

  const [datasets, setDatasets] = useState<
    Partial<Record<AdminFormKey, AnalyzedFormDataset>>
  >({});
  const [loadingMap, setLoadingMap] = useState<
    Partial<Record<AdminFormKey, boolean>>
  >({});
  const [errorMap, setErrorMap] = useState<
    Partial<Record<AdminFormKey, string | null>>
  >({});
  const [exportingKey, setExportingKey] = useState<AdminFormKey | null>(null);

  // Per-view UI states
  const [activeSectionTab, setActiveSectionTab] = useState<string>('all');
  const [showPii, setShowPii] = useState(false);
  const [commentSearch, setCommentSearch] = useState('');
  const [commentQuestionFilter, setCommentQuestionFilter] = useState('all');
  const [profSearch, setProfSearch] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const syncTab = useCallback(
    async (formKey: AdminFormKey, overrideUrl?: string) => {
      const cfg = ADMIN_SHEET_CONFIGS.find((c) => c.key === formKey);
      if (!cfg) return;

      const rawUrl = (
        overrideUrl !== undefined
          ? overrideUrl
          : customUrls[formKey] ?? cfg.defaultCsvUrl
      ).trim();

      setLoadingMap((prev) => ({ ...prev, [formKey]: true }));
      setErrorMap((prev) => ({ ...prev, [formKey]: null }));

      try {
        let csvText = '';
        let sourceLabel = 'Base oficial 2026 carregada';

        if (rawUrl) {
          const normalizedUrl = normalizeGoogleSheetsCsvUrl(rawUrl);
          // Sem cabeçalhos customizados e com redirect: "follow" para compatibilidade com Google Apps Script (/exec) e gviz CSV
          const res = await fetch(normalizedUrl, { redirect: 'follow' });
          if (!res.ok) {
            throw new Error(
              `Não foi possível ler a planilha (HTTP ${res.status}). Verifique se está publicada como pública ou use "Importar CSV Manual".`
            );
          }
          csvText = await res.text();
          // Guard against HTML login redirect page returned instead of CSV
          if (
            csvText.trimStart().toLowerCase().startsWith('<!doctype html') ||
            csvText.trimStart().toLowerCase().startsWith('<html')
          ) {
            throw new Error(
              'A URL retornou uma página HTML em vez de CSV. Publique a planilha para leitura pública (ou via Apps Script) ou use "Importar CSV Manual".'
            );
          }
          sourceLabel = normalizedUrl.includes('script.google.com')
            ? 'Sincronizado via Google Apps Script'
            : 'Sincronizado via Google Sheets CSV';
        } else {
          const res = await fetch(cfg.bundledCsvPath, { redirect: 'follow' });
          if (!res.ok) {
            throw new Error(
              'Não foi possível carregar o arquivo CSV local de referência.'
            );
          }
          csvText = await res.text();
          sourceLabel = 'Planilha oficial 2026 carregada';
        }

        const analyzed = parseAndAnalyzeCsv(
          csvText,
          formKey,
          cfg.label,
          sourceLabel
        );
        setDatasets((prev) => ({ ...prev, [formKey]: analyzed }));
      } catch (err) {
        setErrorMap((prev) => ({
          ...prev,
          [formKey]:
            err instanceof Error
              ? err.message
              : 'Erro ao sincronizar os dados CSV.',
        }));
      } finally {
        setLoadingMap((prev) => ({ ...prev, [formKey]: false }));
      }
    },
    [customUrls]
  );

  // Load all 4 bundled/configured CSVs once on mount
  useEffect(() => {
    for (const cfg of ADMIN_SHEET_CONFIGS) {
      void syncTab(cfg.key);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset sub-filters & LGPD toggle when switching form tabs
  useEffect(() => {
    setShowPii(false);
    setCommentSearch('');
    setCommentQuestionFilter('all');
    setProfSearch('');
    if (activeFormKey === 'discentes') {
      setActiveSectionTab('ranking-docente');
    } else if (activeFormKey === 'egressos') {
      setActiveSectionTab('egressos-kpis');
    } else {
      setActiveSectionTab('all');
    }
  }, [activeFormKey]);

  const activeConfig = useMemo(
    () =>
      ADMIN_SHEET_CONFIGS.find((c) => c.key === activeFormKey) ??
      ADMIN_SHEET_CONFIGS[0],
    [activeFormKey]
  );

  const activeDataset = datasets[activeFormKey];
  const isLoadingActive = Boolean(loadingMap[activeFormKey]);
  const activeError = errorMap[activeFormKey];

  const handleSaveAndSyncUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const draft = (urlDrafts[activeFormKey] ?? '').trim();
    const normalized = draft ? normalizeGoogleSheetsCsvUrl(draft) : '';
    const next = { ...customUrls, [activeFormKey]: normalized };
    setCustomUrls(next);
    setUrlDrafts((prev) => ({ ...prev, [activeFormKey]: normalized }));
    try {
      window.localStorage.setItem(CUSTOM_URLS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
    await syncTab(activeFormKey, normalized);
  };

  const handleManualCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const analyzed = parseAndAnalyzeCsv(
          text,
          activeFormKey,
          activeConfig.label,
          `CSV importado: ${file.name}`
        );
        setDatasets((prev) => ({ ...prev, [activeFormKey]: analyzed }));
        setErrorMap((prev) => ({ ...prev, [activeFormKey]: null }));
      } catch {
        setErrorMap((prev) => ({
          ...prev,
          [activeFormKey]: 'Não foi possível ler o arquivo CSV selecionado.',
        }));
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleExportDocx = async () => {
    if (!activeDataset) return;
    setExportingKey(activeFormKey);
    try {
      await exportFormReportToDocx(activeDataset);
    } catch (err) {
      setErrorMap((prev) => ({
        ...prev,
        [activeFormKey]:
          err instanceof Error
            ? `Erro ao gerar relatório Word: ${err.message}`
            : 'Erro ao gerar relatório Word (.docx).',
      }));
    } finally {
      setExportingKey(null);
    }
  };

  const filteredProfessors = useMemo(() => {
    if (!activeDataset) return [];
    const q = normalizeSearchText(profSearch);
    if (!q) return activeDataset.professorRanking;
    return activeDataset.professorRanking.filter((p) =>
      normalizeSearchText(p.name).includes(q)
    );
  }, [activeDataset, profSearch]);

  const filteredComments = useMemo(() => {
    if (!activeDataset) return [];
    const q = normalizeSearchText(commentSearch);
    return activeDataset.openComments.filter((c) => {
      if (
        commentQuestionFilter !== 'all' &&
        c.questionLabel !== commentQuestionFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        normalizeSearchText(c.text).includes(q) ||
        normalizeSearchText(c.questionLabel).includes(q)
      );
    });
  }, [activeDataset, commentSearch, commentQuestionFilter]);

  const sectionTabs = useMemo(() => {
    if (!activeDataset) return [];
    const list: Array<{ id: string; label: string }> = [];
    if (
      activeDataset.formKey === 'discentes' &&
      activeDataset.professorRanking.length > 0
    ) {
      list.push({
        id: 'ranking-docente',
        label: `Ranking Docente (${activeDataset.professorRanking.length})`,
      });
    }
    if (
      activeDataset.formKey === 'egressos' &&
      activeDataset.egressosHighlights.length > 0
    ) {
      list.push({
        id: 'egressos-kpis',
        label: 'Indicadores-Chave',
      });
    }
    list.push({ id: 'all', label: 'Todas as Seções' });
    for (const sec of activeDataset.sections) {
      list.push({ id: `sec:${sec.name}`, label: sec.name });
    }
    list.push({
      id: 'comments',
      label: `Comentários Abertos (${activeDataset.openComments.length})`,
    });
    return list;
  }, [activeDataset]);

  return (
    <section
      aria-labelledby="admin-panel-title"
      className="w-full max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-10 pb-24 md:pb-16 space-y-6"
    >
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#c5c5d3]/80 pb-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#215aba]">
            Painel Administrativo CPA · Ano de Referência 2026
          </p>
          <h1
            id="admin-panel-title"
            className="font-display text-2xl sm:text-3xl font-bold text-[#00236f]"
          >
            {REPORT_INSTITUTIONAL_TITLE}
          </h1>
          <p className="text-xs sm:text-sm text-[#444651]">
            Análise estatística das 4 planilhas de respostas, ranking de avaliação docente, conformidade LGPD e exportação em Word (.docx).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBackToPortal}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#c5c5d3] bg-white text-xs sm:text-sm font-semibold text-[#00236f] hover:bg-[#eff4ff] transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Voltar ao Portal</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#c5c5d3] bg-white text-xs sm:text-sm font-semibold text-[#444651] hover:text-[#ba1a1a] hover:border-[#ba1a1a]/40 transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sair</span>
          </button>
        </div>
      </div>

      {/* 4 Independent Spreadsheet Tabs */}
      <div
        role="tablist"
        aria-label="Planilhas da Autoavaliação 2026"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
      >
        {ADMIN_SHEET_CONFIGS.map((cfg) => {
          const isActive = cfg.key === activeFormKey;
          const ds = datasets[cfg.key];
          return (
            <button
              key={cfg.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFormKey(cfg.key)}
              className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#00236f] text-white border-[#00236f] shadow-[0_8px_20px_-6px_rgba(0,35,111,0.35)]'
                  : 'bg-white text-[#0b1c30] border-[#c5c5d3]/80 hover:border-[#215aba] hover:bg-[#f8f9ff]'
              }`}
            >
              <p
                className={`text-[11px] font-medium tabular-nums ${
                  isActive ? 'text-[#dce1ff]' : 'text-[#215aba]'
                }`}
              >
                {ds
                  ? `${ds.totalResponses.toLocaleString('pt-BR')} ${ds.totalResponses === 1 ? 'resposta' : 'respostas'}`
                  : 'Carregando...'}
              </p>
              <p className="font-display text-sm sm:text-base font-bold mt-0.5 truncate">
                {cfg.label}
              </p>
              <p
                className={`text-xs truncate mt-0.5 ${
                  isActive ? 'text-white/80' : 'text-[#444651]'
                }`}
              >
                {cfg.audience}
              </p>
            </button>
          );
        })}
      </div>

      {/* Sync Toolbar + Manual CSV Import + Word Export */}
      <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <h2 className="font-display text-lg font-bold text-[#0b1c30]">
              {activeConfig.label} · 2026
            </h2>
            <p className="text-xs text-[#444651]">
              {activeDataset?.sourceLabel ?? 'Aguardando sincronização'} ·{' '}
              <a
                href={activeConfig.formUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#215aba] font-semibold hover:underline inline-flex items-center gap-1"
              >
                <span>Abrir formulário</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void syncTab(activeFormKey)}
              disabled={isLoadingActive}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#00236f] text-white text-xs font-semibold hover:bg-[#1e3a8a] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoadingActive ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Sincronizar Agora</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv,text/plain"
              onChange={handleManualCsvUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#c5c5d3] bg-white text-xs font-semibold text-[#00236f] hover:bg-[#eff4ff] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Importar CSV Manual</span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportDocx()}
              disabled={!activeDataset || exportingKey === activeFormKey}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#0d9488] bg-[#0d9488] text-white text-xs font-semibold hover:bg-[#0f766e] transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {exportingKey === activeFormKey ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>Exportar Relatório (.docx)</span>
            </button>
          </div>
        </div>

        {/* Editable Google Sheets CSV / Apps Script URL */}
        <form
          onSubmit={handleSaveAndSyncUrl}
          className="pt-3 border-t border-[#c5c5d3]/60 flex flex-col sm:flex-row gap-2"
        >
          <label htmlFor="admin-csv-url-input" className="sr-only">
            URL CSV da planilha Google Sheets ou Apps Script para {activeConfig.label}
          </label>
          <input
            id="admin-csv-url-input"
            type="url"
            value={urlDrafts[activeFormKey] ?? ''}
            onChange={(e) =>
              setUrlDrafts((prev) => ({
                ...prev,
                [activeFormKey]: e.target.value,
              }))
            }
            placeholder="URL da planilha Google Sheets (/gviz/tq?tqx=out:csv, link padrão ou Apps Script) — opcional"
            className="flex-1 min-h-[40px] px-3.5 rounded-xl border border-[#c5c5d3] bg-[#f8f9ff] text-xs sm:text-sm text-[#0b1c30] placeholder:text-[#757682] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#215aba]"
          />
          <button
            type="submit"
            disabled={isLoadingActive}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl border border-[#215aba] bg-[#eff4ff] text-xs font-semibold text-[#00236f] hover:bg-[#dce9ff] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Salvar URL e Sincronizar</span>
          </button>
        </form>
      </div>

      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-xl bg-[#fff4f4] border border-[#ba1a1a]/30 text-xs sm:text-sm text-[#7f1d1d]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#ba1a1a]" />
          <span>{activeError}</span>
        </div>
      )}

      {activeDataset && (
        <>
          {/* 3 Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-5 space-y-1">
              <p className="text-xs font-medium text-[#444651]">
                Total de respostas válidas
              </p>
              <p className="font-display text-3xl font-extrabold text-[#00236f] tabular-nums">
                {activeDataset.totalResponses.toLocaleString('pt-BR')}
              </p>
              <p className="text-xs text-[#757682] tabular-nums">
                {activeDataset.blankRowsIgnored > 0
                  ? `${activeDataset.blankRowsIgnored} linha(s) em branco desconsiderada(s)`
                  : 'Ciclo 2026'}
              </p>
            </div>

            <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-5 space-y-1">
              <p className="text-xs font-medium text-[#444651]">
                Última resposta registrada
              </p>
              <p className="font-display text-xl sm:text-2xl font-bold text-[#0b1c30] tabular-nums pt-1">
                {activeDataset.lastResponseDate ?? 'Sem respostas'}
              </p>
              <p className="text-xs text-[#757682]">
                {activeDataset.openComments.length}{' '}
                {activeDataset.openComments.length === 1
                  ? 'comentário aberto'
                  : 'comentários abertos'}
              </p>
            </div>

            <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-5 space-y-1">
              <p className="text-xs font-medium text-[#444651]">
                Média / Taxa geral de satisfação
              </p>
              <p className="font-display text-3xl font-extrabold text-[#0d9488] tabular-nums">
                {activeDataset.overallSatisfactionAverage !== null
                  ? `${activeDataset.overallSatisfactionAverage.toFixed(2).replace('.', ',')}`
                  : '—'}
                {activeDataset.overallSatisfactionAverage !== null && (
                  <span className="text-base font-semibold text-[#444651]">
                    {' '}
                    / 5,00 ({activeDataset.overallSatisfactionPercent}%)
                  </span>
                )}
              </p>
              <p className="text-xs text-[#757682]">
                Escala padronizada de 1 a 5 pontos
              </p>
            </div>
          </div>

          {/* LGPD Privacy Banner */}
          {activeDataset.piiColumns.length > 0 && (
            <div className="bg-[#eff4ff] border border-[#c5c5d3]/80 rounded-2xl p-4 sm:px-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <ShieldCheck
                    className="w-5 h-5 text-[#00236f] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-xs text-[#0b1c30] space-y-0.5">
                    <p className="font-semibold">
                      Proteção de dados (LGPD) ativa
                    </p>
                    <p className="text-[#444651]">
                      Colunas identificáveis detectadas e ocultadas dos gráficos, resumos e relatórios Word:{' '}
                      <strong className="text-[#0b1c30]">
                        {activeDataset.piiColumns.join(', ')}
                      </strong>
                      .
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={showPii}
                  onClick={() => setShowPii((prev) => !prev)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#c5c5d3] bg-white text-xs font-semibold text-[#00236f] hover:bg-[#f8f9ff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showPii ? (
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {showPii
                      ? 'Ocultar dados identificáveis'
                      : 'Exibir dados identificáveis'}
                  </span>
                </button>
              </div>

              {showPii && (
                <div className="bg-white border border-[#c5c5d3]/80 rounded-xl overflow-x-auto">
                  {activeDataset.identifiableRows.length === 0 ? (
                    <p className="p-4 text-xs text-[#444651]">
                      Nenhum dado pessoal preenchido nas respostas atuais.
                    </p>
                  ) : (
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="bg-[#f8f9ff] border-b border-[#c5c5d3]/70 text-[#00236f]">
                          <th className="px-3 py-2.5 font-semibold">#</th>
                          <th className="px-3 py-2.5 font-semibold">Data/Hora</th>
                          {activeDataset.piiColumns.map((col) => (
                            <th key={col} className="px-3 py-2.5 font-semibold">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#c5c5d3]/50">
                        {activeDataset.identifiableRows.map((row) => (
                          <tr key={row.rowIndex}>
                            <td className="px-3 py-2 tabular-nums text-[#444651]">
                              {row.rowIndex}
                            </td>
                            <td className="px-3 py-2 tabular-nums text-[#444651] whitespace-nowrap">
                              {row.timestamp}
                            </td>
                            {activeDataset.piiColumns.map((col) => (
                              <td key={col} className="px-3 py-2 text-[#0b1c30]">
                                {row.values[col]}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Section Navigation Tabs (No vertical arrows) */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#eff4ff] border border-[#c5c5d3]/70 rounded-2xl">
            {sectionTabs.map((tab) => {
              const active = activeSectionTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSectionTab(tab.id)}
                  aria-pressed={active}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#00236f] shadow-sm'
                      : 'text-[#444651] hover:text-[#00236f]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* VIEW: Discentes Professor Ranking */}
          {activeSectionTab === 'ranking-docente' &&
            activeDataset.formKey === 'discentes' && (
              <div className="space-y-6">
                <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="space-y-1">
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#215aba]">
                        <Award className="w-4 h-4" aria-hidden="true" />
                        <span>Avaliação Discente · 17 Docentes (2026)</span>
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#00236f]">
                        Ranking de Professores Mais Bem Avaliados
                      </h3>
                      <p className="text-xs text-[#444651]">
                        Critérios: Plano de ensino, avaliações compatíveis e cumprimento do programa. Respostas &quot;Não se aplica&quot;, &quot;Não cursei&quot; e vazias são desconsideradas.
                      </p>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-[#757682] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <label htmlFor="prof-search-input" className="sr-only">
                        Filtrar professor por nome
                      </label>
                      <input
                        id="prof-search-input"
                        type="search"
                        value={profSearch}
                        onChange={(e) => setProfSearch(e.target.value)}
                        placeholder="Filtrar professor..."
                        className="w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-[#c5c5d3] bg-[#f8f9ff] text-xs text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#215aba]"
                      />
                    </div>
                  </div>

                  {/* Horizontal Bar Chart */}
                  <div className="space-y-3">
                    {filteredProfessors.map((prof) => {
                      const pct =
                        prof.averageScore !== null
                          ? Math.round((prof.averageScore / 5) * 100)
                          : 0;
                      const barClass =
                        prof.averageScore === null
                          ? 'bg-[#c5c5d3]'
                          : prof.averageScore >= 4.5
                            ? 'bg-[#00236f]'
                            : prof.averageScore >= 3.5
                              ? 'bg-[#215aba]'
                              : prof.averageScore >= 2.5
                                ? 'bg-[#0d9488]'
                                : 'bg-[#b45309]';
                      return (
                        <div key={prof.name} className="space-y-1">
                          <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                            <span className="font-semibold text-[#0b1c30] truncate">
                              <span className="text-[#215aba] font-bold tabular-nums mr-1.5">
                                {prof.rank}º
                              </span>
                              {prof.name}
                            </span>
                            <span className="tabular-nums text-xs font-semibold text-[#00236f] shrink-0">
                              {prof.averageScore !== null
                                ? `${prof.averageScore.toFixed(2).replace('.', ',')} / 5,00`
                                : 'Sem avaliações'}{' '}
                              <span className="text-[#444651] font-normal">
                                ({prof.totalEvaluations}{' '}
                                {prof.totalEvaluations === 1 ? 'aluno' : 'alunos'})
                              </span>
                            </span>
                          </div>
                          <div
                            className="w-full h-3 rounded-full bg-[#e5eeff] overflow-hidden"
                            role="progressbar"
                            aria-valuenow={pct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`${prof.name}: média ${prof.averageScore ?? 0} de 5`}
                          >
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${barClass}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Ordered Detailed Table */}
                <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl overflow-hidden">
                  <div className="px-5 py-3.5 bg-[#f8f9ff] border-b border-[#c5c5d3]/70">
                    <h4 className="font-display text-sm font-bold text-[#00236f]">
                      Tabela Completa de Distribuição das Avaliações
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#c5c5d3]/70 text-[#444651] text-xs">
                          <th className="px-4 py-3 font-semibold w-12 text-center">#</th>
                          <th className="px-4 py-3 font-semibold">Professor(a)</th>
                          <th className="px-3 py-3 font-semibold text-center">Alunos</th>
                          <th className="px-3 py-3 font-semibold text-center">Média</th>
                          <th className="px-2 py-3 font-semibold text-center">5</th>
                          <th className="px-2 py-3 font-semibold text-center">4</th>
                          <th className="px-2 py-3 font-semibold text-center">3</th>
                          <th className="px-2 py-3 font-semibold text-center">2</th>
                          <th className="px-2 py-3 font-semibold text-center">1</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#c5c5d3]/50 tabular-nums">
                        {filteredProfessors.map((prof) => (
                          <tr key={prof.name} className="hover:bg-[#f8f9ff]">
                            <td className="px-4 py-2.5 text-center font-bold text-[#00236f]">
                              {prof.rank}º
                            </td>
                            <td className="px-4 py-2.5 font-medium text-[#0b1c30]">
                              {prof.name}
                            </td>
                            <td className="px-3 py-2.5 text-center text-[#444651]">
                              {prof.totalEvaluations}
                            </td>
                            <td className="px-3 py-2.5 text-center font-extrabold text-[#00236f]">
                              {prof.averageScore !== null
                                ? prof.averageScore.toFixed(2).replace('.', ',')
                                : '—'}
                            </td>
                            {([5, 4, 3, 2, 1] as const).map((score) => {
                              const bucket = prof.distribution.find(
                                (d) => d.score === score
                              );
                              return (
                                <td
                                  key={score}
                                  className="px-2 py-2.5 text-center text-[#444651]"
                                >
                                  {bucket?.count ?? 0}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

          {/* VIEW: Egressos Key Indicators */}
          {activeSectionTab === 'egressos-kpis' &&
            activeDataset.formKey === 'egressos' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#00236f]">
                  <BarChart3 className="w-5 h-5" aria-hidden="true" />
                  <h3 className="font-display text-lg sm:text-xl font-bold">
                    Indicadores-Chave · Discentes Egressos 2026
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeDataset.egressosHighlights.map((hl) => (
                    <article
                      key={hl.id}
                      className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-[#215aba]">
                            {hl.title}
                          </p>
                          <p className="font-display text-base sm:text-lg font-bold text-[#0b1c30] mt-0.5">
                            {hl.topLabel}
                          </p>
                        </div>
                        <span className="font-display text-xl font-extrabold text-[#00236f] tabular-nums shrink-0">
                          {hl.validResponses > 0 ? `${hl.topPercent}%` : '—'}
                        </span>
                      </div>

                      {hl.options.length > 0 ? (
                        <div className="space-y-2 pt-2 border-t border-[#c5c5d3]/50">
                          {hl.options.map((opt) => (
                            <div key={opt.label} className="space-y-1">
                              <div className="flex justify-between gap-2 text-xs">
                                <span className="text-[#444651] truncate">
                                  {opt.label}
                                </span>
                                <span className="font-semibold text-[#0b1c30] tabular-nums shrink-0">
                                  {opt.count} ({opt.percent}%)
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-[#e5eeff] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#215aba]"
                                  style={{ width: `${Math.max(4, opt.percent)}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[#757682] italic">
                          Aguardando respostas da planilha de Discentes Egressos.
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}

          {/* VIEW: All or Specific Section / Eixo */}
          {(activeSectionTab === 'all' ||
            activeSectionTab.startsWith('sec:')) && (
            <div className="space-y-8">
              {activeDataset.sections
                .filter(
                  (sec) =>
                    activeSectionTab === 'all' ||
                    activeSectionTab === `sec:${sec.name}`
                )
                .map((sec) => (
                  <div key={sec.name} className="space-y-4">
                    <div className="flex items-baseline justify-between gap-2 border-b border-[#c5c5d3]/70 pb-2">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#00236f]">
                        {sec.name}
                      </h3>
                      <span className="text-xs font-medium text-[#444651] tabular-nums">
                        {sec.questions.length}{' '}
                        {sec.questions.length === 1 ? 'pergunta' : 'perguntas'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {sec.questions.map((q) => (
                        <QuestionChartCard key={q.columnIndex} question={q} />
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* VIEW: Open Comments (anonymized & filterable) */}
          {activeSectionTab === 'comments' && (
            <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="font-display text-lg font-bold text-[#00236f] inline-flex items-center gap-2">
                    <MessageSquareText className="w-5 h-5" aria-hidden="true" />
                    <span>
                      Comentários, Críticas, Sugestões e Elogios (
                      {filteredComments.length})
                    </span>
                  </h3>
                  <p className="text-xs text-[#444651]">
                    Respostas textuais livres exibidas sem identificação pessoal (LGPD).
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#757682] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <label htmlFor="admin-comment-search" className="sr-only">
                    Buscar nos comentários
                  </label>
                  <input
                    id="admin-comment-search"
                    type="search"
                    value={commentSearch}
                    onChange={(e) => setCommentSearch(e.target.value)}
                    placeholder="Filtrar por palavra-chave..."
                    className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-[#c5c5d3] bg-[#f8f9ff] text-xs sm:text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#215aba]"
                  />
                </div>

                {activeDataset.openCommentQuestions.length > 1 && (
                  <select
                    aria-label="Filtrar por pergunta aberta"
                    value={commentQuestionFilter}
                    onChange={(e) => setCommentQuestionFilter(e.target.value)}
                    className="min-h-[40px] px-3 rounded-xl border border-[#c5c5d3] bg-white text-xs sm:text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#215aba]"
                  >
                    <option value="all">Todas as perguntas abertas</option>
                    {activeDataset.openCommentQuestions.map((qLabel) => (
                      <option key={qLabel} value={qLabel}>
                        {qLabel}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {filteredComments.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#444651]">
                  Nenhum comentário encontrado para os filtros atuais.
                </p>
              ) : (
                <div className="divide-y divide-[#c5c5d3]/60 border-t border-[#c5c5d3]/60">
                  {filteredComments.map((comment) => (
                    <div key={comment.id} className="py-4 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#215aba]">
                          {comment.questionLabel}
                        </span>
                        <span className="text-[#757682] tabular-nums">
                          {comment.timestamp}
                        </span>
                      </div>
                      <p className="text-sm text-[#0b1c30] leading-relaxed whitespace-pre-wrap">
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
};
