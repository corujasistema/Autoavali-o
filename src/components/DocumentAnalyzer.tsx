import React, { useEffect, useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  Loader2,
  AlertCircle,
  Send,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  formatFileSize,
  validateDocumentUpload,
} from '../utils/portalLogic';

export interface UploadedDocumentPayload {
  fileName: string;
  mimeType: string;
  base64Data: string;
  sizeBytes: number;
}

export interface DocumentAnalysisResult {
  title: string;
  documentType: string;
  executiveSummary: string;
  keyPoints: string[];
  structuredData: Array<{ label: string; value: string; category: string }>;
  recommendations: string[];
  directAnswer: string;
}

interface DocumentAnalyzerProps {
  externalFile: UploadedDocumentPayload | null;
  onClearExternalFile: () => void;
}

const PRESET_QUESTIONS = [
  'Resuma os principais indicadores de satisfação e pontos críticos.',
  'Extraia prazos, datas, responsáveis e metas citadas no arquivo.',
  'Quais melhorias de infraestrutura ou ensino foram solicitadas?',
];

export const DocumentAnalyzer: React.FC<DocumentAnalyzerProps> = ({
  externalFile,
  onClearExternalFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<UploadedDocumentPayload | null>(
    null
  );
  const [customQuestion, setCustomQuestion] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<DocumentAnalysisResult | null>(null);

  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [askingFollowUp, setAskingFollowUp] = useState(false);
  const [qaHistory, setQaHistory] = useState<
    Array<{ question: string; answer: string }>
  >([]);

  const runAnalysis = async (
    payload: UploadedDocumentPayload,
    questionOverride?: string
  ) => {
    setAnalyzing(true);
    setError(null);
    setAnalysis(null);
    setQaHistory([]);

    try {
      const res = await fetch('/api/documents/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: payload.fileName,
          mimeType: payload.mimeType,
          base64Data: payload.base64Data,
          customQuestion: questionOverride ?? customQuestion,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Falha ao analisar documento.');
      }

      setAnalysis(data.analysis);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro inesperado durante a análise.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    if (externalFile) {
      setSelectedFile(externalFile);
      runAnalysis(externalFile);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalFile]);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;

    const validation = validateDocumentUpload(file.name, file.type, file.size);
    if (!validation.valid || !validation.mimeType) {
      setError(validation.error || 'Arquivo inválido.');
      return;
    }

    setError(null);
    onClearExternalFile();

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64Data = result.includes(',') ? result.split(',')[1] : result;
      setSelectedFile({
        fileName: file.name,
        mimeType: validation.mimeType!,
        base64Data,
        sizeBytes: file.size,
      });
      setAnalysis(null);
      setQaHistory([]);
    };
    reader.onerror = () => {
      setError('Não foi possível ler o arquivo selecionado.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setAnalysis(null);
    setQaHistory([]);
    setError(null);
    onClearExternalFile();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAskFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !followUpQuestion.trim()) return;

    const q = followUpQuestion.trim();
    setAskingFollowUp(true);
    setError(null);

    try {
      const res = await fetch('/api/documents/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: selectedFile.fileName,
          mimeType: selectedFile.mimeType,
          base64Data: selectedFile.base64Data,
          question: q,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Não foi possível responder à pergunta.');
      }

      setQaHistory((prev) => [...prev, { question: q, answer: data.answer }]);
      setFollowUpQuestion('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Falha ao consultar o documento.'
      );
    } finally {
      setAskingFollowUp(false);
    }
  };

  return (
    <section className="space-y-8">
      <div className="space-y-1.5 max-w-2xl">
        <p className="text-xs font-semibold text-[#215aba]">
          Análise Documental CPA
        </p>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0b1c30]">
          Analisar Relatórios, Planilhas e Apresentações
        </h1>
        <p className="text-sm md:text-base text-[#444651] leading-relaxed">
          Envie arquivos PDF (.pdf), Word (.docx), Excel (.xlsx) ou PowerPoint (.pptx) para extrair resumos executivos, indicadores estruturados e responder perguntas diretamente sobre o conteúdo do arquivo.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Upload & Question Column */}
        <div className="lg:col-span-5 bg-white border border-[#c5c5d3]/70 rounded-2xl p-5 md:p-6 space-y-5">
          {!selectedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFileSelected(e.dataTransfer.files?.[0]);
              }}
              className={`rounded-xl border-[1.5px] border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? 'border-[#00236f] bg-[#eff4ff]'
                  : 'border-[#757682] bg-[#f8f9ff]'
              }`}
            >
              <UploadCloud
                className="w-9 h-9 text-[#215aba] mx-auto mb-3"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-[#0b1c30]">
                Selecione ou arraste um arquivo institucional
              </p>
              <p className="text-xs text-[#444651] mt-1">
                PDF, Word (.docx), Excel (.xlsx) ou PowerPoint (.pptx) · até 45 MB
              </p>

              <input
                ref={fileInputRef}
                id="document-upload-input"
                type="file"
                accept=".pdf,.docx,.xlsx,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
                className="sr-only"
              />
              <label
                htmlFor="document-upload-input"
                className="mt-4 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#00236f] text-white text-sm font-semibold cursor-pointer hover:bg-[#1e3a8a] transition-colors"
              >
                Escolher arquivo
              </label>
            </div>
          ) : (
            <div className="rounded-xl bg-[#eff4ff] border border-[#c5c5d3] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white text-[#00236f] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0b1c30] truncate">
                    {selectedFile.fileName}
                  </p>
                  <p className="text-xs text-[#444651] tabular-nums">
                    {formatFileSize(selectedFile.sizeBytes)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                aria-label={`Remover ${selectedFile.fileName}`}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6]/50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Optional Focus Question */}
          <div className="space-y-2">
            <label
              htmlFor="analysis-focus-question"
              className="block text-sm font-semibold text-[#0b1c30]"
            >
              Pergunta ou foco da análise (opcional)
            </label>
            <textarea
              id="analysis-focus-question"
              rows={3}
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              placeholder="Ex.: Quais foram os cursos com maior demanda por melhorias em laboratórios?"
              className="w-full rounded-xl border border-[#c5c5d3] bg-white p-3 text-sm text-[#0b1c30] placeholder:text-[#757682] focus:outline-none focus:ring-2 focus:ring-[#215aba]"
            />
            <div className="space-y-1.5 pt-1">
              <p className="text-xs font-medium text-[#444651]">
                Sugestões rápidas:
              </p>
              <div className="divide-y divide-[#c5c5d3]/50 border border-[#c5c5d3]/60 rounded-xl overflow-hidden">
                {PRESET_QUESTIONS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCustomQuestion(preset)}
                    className="w-full text-left text-xs px-3 py-2 bg-[#f8f9ff] text-[#00236f] hover:bg-[#eff4ff] transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!selectedFile || analyzing}
            onClick={() => selectedFile && runAnalysis(selectedFile)}
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#00236f] text-white text-sm font-semibold hover:bg-[#1e3a8a] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analisando documento...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analisar Documento</span>
              </>
            )}
          </button>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#ffdad6]/50 border border-[#ba1a1a]/30 p-3.5 flex items-start gap-2.5 text-xs font-medium text-[#93000a]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Results & Follow-up Column */}
        <div className="lg:col-span-7 bg-white border border-[#c5c5d3]/70 rounded-2xl p-5 md:p-6 min-h-[380px] flex flex-col space-y-6">
          {!analysis && !analyzing ? (
            <div className="flex-1 py-12 flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-2">
              <FileText className="w-8 h-8 text-[#757682] mx-auto" />
              <h2 className="font-display text-lg font-semibold text-[#0b1c30]">
                Aguardando envio de arquivo
              </h2>
              <p className="text-sm text-[#444651] leading-relaxed">
                Após selecionar um documento PDF, Word, Excel ou PowerPoint e clicar em Analisar Documento, o resumo executivo, dados extraídos e perguntas aparecerão aqui.
              </p>
            </div>
          ) : analyzing ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-sm text-[#444651]">
              <Loader2 className="w-7 h-7 animate-spin text-[#00236f]" />
              <span>Extraindo dados estruturados e pontos-chave do arquivo...</span>
            </div>
          ) : (
            analysis && (
              <div className="space-y-6">
                <div className="pb-4 border-b border-[#c5c5d3]/60 space-y-1">
                  <p className="text-xs font-semibold text-[#0d9488]">
                    {analysis.documentType} · Análise concluída
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#0b1c30]">
                    {analysis.title}
                  </h2>
                </div>

                {/* Executive Summary */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#444651]">
                    Resumo Executivo
                  </h3>
                  <p className="text-sm md:text-base text-[#0b1c30] leading-relaxed">
                    {analysis.executiveSummary}
                  </p>
                </div>

                {/* Direct Answer */}
                {analysis.directAnswer && (
                  <div className="rounded-xl bg-[#eff4ff] border border-[#c5c5d3]/70 p-4 space-y-1">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#00236f]">
                      Síntese / Resposta Direta
                    </h3>
                    <p className="text-sm text-[#0b1c30] leading-relaxed">
                      {analysis.directAnswer}
                    </p>
                  </div>
                )}

                {/* Key Points */}
                {analysis.keyPoints?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#444651]">
                      Pontos-Chave Extraídos
                    </h3>
                    <ul className="space-y-2">
                      {analysis.keyPoints.map((pt, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-[#0b1c30]"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Structured Data Table */}
                {analysis.structuredData?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#444651]">
                      Dados e Indicadores Estruturados
                    </h3>
                    <div className="overflow-x-auto border border-[#c5c5d3]/70 rounded-xl">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-[#eff4ff] border-b border-[#c5c5d3]/70">
                            <th className="py-2.5 px-3 text-xs font-semibold text-[#00236f]">
                              Categoria
                            </th>
                            <th className="py-2.5 px-3 text-xs font-semibold text-[#00236f]">
                              Item
                            </th>
                            <th className="py-2.5 px-3 text-xs font-semibold text-[#00236f]">
                              Valor / Registro
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#c5c5d3]/50">
                          {analysis.structuredData.map((row, i) => (
                            <tr key={i}>
                              <td className="py-2 px-3 text-xs text-[#444651]">
                                {row.category}
                              </td>
                              <td className="py-2 px-3 font-medium text-[#0b1c30]">
                                {row.label}
                              </td>
                              <td className="py-2 px-3 font-mono text-xs text-[#00236f] tabular-nums">
                                {row.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                {analysis.recommendations?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#444651]">
                      Encaminhamentos Identificados
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-[#444651]">
                      {analysis.recommendations.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <hr className="border-[#c5c5d3]/60" />

                {/* Grounded Q&A */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#444651]">
                    Perguntar sobre este documento
                  </h3>

                  {qaHistory.length > 0 && (
                    <div className="space-y-3">
                      {qaHistory.map((item, i) => (
                        <div
                          key={i}
                          className="rounded-xl bg-[#f8f9ff] border border-[#c5c5d3]/60 p-3.5 space-y-1.5"
                        >
                          <p className="text-xs font-semibold text-[#00236f]">
                            Pergunta: {item.question}
                          </p>
                          <p className="text-sm text-[#0b1c30] leading-relaxed whitespace-pre-line">
                            {item.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={handleAskFollowUp}
                    className="flex flex-col sm:flex-row gap-2"
                  >
                    <label htmlFor="follow-up-question" className="sr-only">
                      Faça uma pergunta sobre o documento enviado
                    </label>
                    <input
                      id="follow-up-question"
                      type="text"
                      value={followUpQuestion}
                      onChange={(e) => setFollowUpQuestion(e.target.value)}
                      placeholder="Faça uma pergunta específica sobre este arquivo..."
                      className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#c5c5d3] bg-white text-sm text-[#0b1c30] placeholder:text-[#757682] focus:outline-none focus:ring-2 focus:ring-[#215aba]"
                    />
                    <button
                      type="submit"
                      disabled={askingFollowUp || !followUpQuestion.trim()}
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-[#215aba] text-white text-sm font-semibold hover:bg-[#1e3a8a] disabled:opacity-50 transition-colors whitespace-nowrap"
                    >
                      {askingFollowUp ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>Perguntar</span>
                    </button>
                  </form>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
};
