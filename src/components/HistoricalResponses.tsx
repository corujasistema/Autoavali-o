import React, { useMemo, useState } from 'react';
import {
  FileText,
  ExternalLink,
  Eye,
  Download,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  HISTORICAL_REPORTS,
  HistoricalReportItem,
  filterHistoricalReports,
} from '../utils/portalLogic';

interface HistoricalResponsesProps {
  onGoToAnalyzer: () => void;
}

export const HistoricalResponses: React.FC<HistoricalResponsesProps> = ({
  onGoToAnalyzer,
}) => {
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewReport, setPreviewReport] =
    useState<HistoricalReportItem | null>(null);

  const years = useMemo(
    () => HISTORICAL_REPORTS.map((r) => r.year),
    []
  );

  const filteredReports = useMemo(
    () => filterHistoricalReports(HISTORICAL_REPORTS, selectedYear, searchQuery),
    [selectedYear, searchQuery]
  );

  return (
    <section aria-labelledby="history-title" className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#215aba] tabular-nums">
            Série Histórica CPA · 2019 a 2025
          </p>
          <h1
            id="history-title"
            className="font-display text-2xl sm:text-3xl font-bold text-[#0b1c30]"
          >
            Respostas e Relatórios de Anos Anteriores
          </h1>
          <p className="text-sm sm:text-base text-[#444651] leading-relaxed">
            Consulte os relatórios anuais consolidados com as respostas dos formulários de autoavaliação institucional da FAETERJ-Rio. Selecione um ano para ler diretamente na tela ou baixar o arquivo oficial.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToAnalyzer}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[#215aba]/40 bg-[#eff4ff] text-xs sm:text-sm font-semibold text-[#00236f] hover:bg-[#dce9ff] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Analisar um relatório com IA</span>
        </button>
      </div>

      {/* Filters Row: Year Segmented Controls + Search */}
      <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#eff4ff] rounded-xl overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedYear('all')}
            aria-pressed={selectedYear === 'all'}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
              selectedYear === 'all'
                ? 'bg-white text-[#00236f] shadow-sm'
                : 'text-[#444651] hover:text-[#00236f]'
            }`}
          >
            Todos ({HISTORICAL_REPORTS.length})
          </button>
          {years.map((year) => {
            const active = selectedYear === year;
            return (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                aria-pressed={active}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                  active
                    ? 'bg-white text-[#00236f] shadow-sm'
                    : 'text-[#444651] hover:text-[#00236f]'
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#444651] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="historical-search-input" className="sr-only">
            Buscar relatórios por ano, segmento ou palavra-chave
          </label>
          <input
            id="historical-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por ano (ex.: 2024), formato (PDF) ou tema (ensino remoto, egressos)..."
            className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-[#c5c5d3] bg-white text-sm text-[#0b1c30] placeholder:text-[#757682] focus:outline-none focus:ring-2 focus:ring-[#215aba]"
          />
        </div>
      </div>

      {/* Inline Embedded Reader when a report is selected */}
      {previewReport && (
        <div
          id="report-reader-panel"
          className="bg-white border border-[#215aba]/50 rounded-2xl overflow-hidden shadow-[0_8px_24px_-4px_rgba(0,35,111,0.12)]"
        >
          <div className="px-4 sm:px-6 py-4 bg-[#eff4ff] border-b border-[#c5c5d3]/70 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#215aba] tabular-nums">
                Leitura integrada · {previewReport.year} · {previewReport.format}
              </p>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#00236f] truncate">
                {previewReport.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={previewReport.viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-[#c5c5d3] bg-white text-xs font-semibold text-[#00236f] hover:bg-[#f8f9ff] transition-colors whitespace-nowrap"
              >
                <span>Abrir em nova aba</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                aria-label={`Fechar visualização de ${previewReport.title}`}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white border border-[#c5c5d3] text-[#444651] hover:text-[#00236f] hover:bg-[#f8f9ff] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="w-full h-[65vh] min-h-[420px] bg-[#f8f9ff]">
            <iframe
              title={previewReport.title}
              src={previewReport.previewUrl}
              className="w-full h-full border-0"
              allow="autoplay"
            />
          </div>
        </div>
      )}

      {/* Reports Grid */}
      {filteredReports.length === 0 ? (
        <div className="bg-white border border-[#c5c5d3]/80 rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold text-[#0b1c30]">
            Nenhum relatório encontrado para os filtros selecionados.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedYear('all');
              setSearchQuery('');
            }}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#00236f] text-white text-sm font-semibold hover:bg-[#1e3a8a]"
          >
            Mostrar todos os anos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredReports.map((report) => {
            const isPreviewing = previewReport?.id === report.id;
            return (
              <article
                key={report.id}
                className={`bg-white border rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 transition-all ${
                  isPreviewing
                    ? 'border-[#00236f] ring-1 ring-[#00236f]/20'
                    : 'border-[#c5c5d3]/80 hover:border-[#215aba]/70 hover:shadow-[0_8px_24px_-4px_rgba(0,35,111,0.08)]'
                }`}
              >
                <div className="space-y-3">
                  {/* Quiet unboxed metadata line */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#444651] tabular-nums">
                    <span className="font-medium text-[#215aba]">
                      {report.cycleLabel}
                    </span>
                    <span className="font-mono font-medium shrink-0">
                      {report.format}
                    </span>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-[#eff4ff] text-[#00236f] flex flex-col items-center justify-center shrink-0 font-display font-extrabold text-sm tabular-nums">
                      {report.year}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-bold text-[#0b1c30] leading-snug">
                        {report.title}
                      </h2>
                      <p className="text-xs text-[#444651] mt-1">
                        {report.segments.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[#444651] leading-relaxed">
                    {report.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#c5c5d3]/50 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewReport(report);
                      requestAnimationFrame(() => {
                        document
                          .getElementById('report-reader-panel')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      });
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#00236f] text-white text-sm font-semibold hover:bg-[#1e3a8a] transition-colors whitespace-nowrap"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {isPreviewing ? 'Visualizando' : 'Visualizar aqui'}
                    </span>
                  </button>

                  {report.downloadUrl && (
                    <a
                      href={report.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Baixar ${report.title} em PDF`}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-[#c5c5d3] bg-white text-xs font-semibold text-[#00236f] hover:bg-[#eff4ff] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Baixar</span>
                    </a>
                  )}

                  <a
                    href={report.viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Abrir ${report.title} em nova aba`}
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-[#c5c5d3] bg-white text-[#00236f] hover:bg-[#eff4ff] transition-colors shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Helpful tip linking to document analyzer */}
      <div className="bg-[#eff4ff] border border-[#c5c5d3]/70 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <FileText
            className="w-5 h-5 text-[#00236f] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#00236f]">
              Precisa resumir ou comparar um relatório?
            </p>
            <p className="text-xs sm:text-sm text-[#444651]">
              Baixe qualquer relatório PDF acima e envie na aba Analisar Arquivos para extrair indicadores e fazer perguntas sobre as respostas.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoToAnalyzer}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#c5c5d3] text-xs font-semibold text-[#00236f] hover:bg-[#f8f9ff] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          Ir para Analisar Arquivos
        </button>
      </div>
    </section>
  );
};
