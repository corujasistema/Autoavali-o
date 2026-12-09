import Papa from 'papaparse';
import { normalizeSearchText } from './portalLogic';

/**
 * Senha do painel administrativo (altere facilmente aqui).
 */
export const ADMIN_PASSWORD = 'admin2026';

export const REFERENCE_YEAR = 2026;
export const REPORT_INSTITUTIONAL_TITLE =
  'Autoavaliação Institucional FAETERJ-Rio 2026';

export type AdminFormKey = 'tecnico' | 'discentes' | 'docentes' | 'egressos';

export interface AdminSheetConfig {
  key: AdminFormKey;
  label: string;
  shortLabel: string;
  audience: string;
  formUrl: string;
  /**
   * URL padrão de leitura CSV (Google Visualization API ou Apps Script).
   * Pode ser preenchida aqui ou editada diretamente pelo administrador no painel (salva em localStorage).
   */
  defaultCsvUrl: string;
  /**
   * Caminho do CSV de referência embutido em /public/assets/aistudio/ para carregamento imediato.
   */
  bundledCsvPath: string;
}

export const ADMIN_SHEET_CONFIGS: AdminSheetConfig[] = [
  {
    key: 'tecnico',
    label: 'Técnico Administrativo',
    shortLabel: 'Téc. Administrativo',
    audience: 'Servidores e Equipe Técnica',
    formUrl: 'https://forms.gle/QvZfV85Dknr3FDpW9',
    defaultCsvUrl: '',
    bundledCsvPath:
      '/assets/aistudio/Al_T_cnico_Administrativo_2026__respostas__ef01b8fd',
  },
  {
    key: 'discentes',
    label: 'Discentes',
    shortLabel: 'Discentes',
    audience: 'Estudantes de Graduação',
    formUrl: 'https://forms.gle/E9P5kw4bWVRLv7BLA',
    defaultCsvUrl: '',
    bundledCsvPath:
      '/assets/aistudio/AI_DISCENTES_2026__respostas__474d2bb9',
  },
  {
    key: 'docentes',
    label: 'Docentes',
    shortLabel: 'Docentes',
    audience: 'Corpo Docente',
    formUrl: 'https://forms.gle/tsbkh3mEhJJ1sT747',
    defaultCsvUrl: '',
    bundledCsvPath:
      '/assets/aistudio/Al_Docentes_2026__respostas__8f743c15',
  },
  {
    key: 'egressos',
    label: 'Discentes Egressos',
    shortLabel: 'Egressos',
    audience: 'Ex-Alunos e Egressos',
    formUrl: 'https://forms.gle/SGhwS7EKofw78XRY6',
    defaultCsvUrl: '',
    bundledCsvPath:
      '/assets/aistudio/AI_DISCENTES_EGRESSOS_2026__respostas__b3304f50',
  },
];

export const OFFICIAL_PROFESSORS: readonly string[] = [
  'Alexandre Louzada',
  'Alfredo Boente',
  'André Henrique Pedrosa Neves',
  'Claudia Ferlin',
  'Cláudio Bispo de Jesus da Costa',
  'Eduardo José Paz Ferreira Barreto',
  'Leonardo Soares Vianna',
  'Marcio Belo Rodrigues da Silva',
  'Maria Cláudia Roenick Guimarães',
  'Miguel Carvalho',
  'Nelson Luis Soares Bezerra',
  'Paulo Ricardo Galhanone',
  'Ricardo Marciano dos Santos',
  'Rosângela de Sena Almeida',
  'Rute Candida de Freitas',
  'Wagner da Silva Zanco',
  'Vinicius Marques',
];

export interface OptionFrequency {
  label: string;
  count: number;
  percent: number;
  numericScore: number | null;
}

export interface AnalyzedQuestion {
  columnIndex: number;
  rawHeader: string;
  label: string;
  section: string;
  isMultiSelect: boolean;
  isOpenText: boolean;
  isPii: boolean;
  isScaleQuestion: boolean;
  validResponses: number;
  averageScore: number | null;
  options: OptionFrequency[];
}

export interface ScoreDistributionBucket {
  score: 1 | 2 | 3 | 4 | 5;
  label: string;
  count: number;
  percent: number;
}

export interface ProfessorRankingItem {
  rank: number;
  name: string;
  totalEvaluations: number;
  averageScore: number | null;
  positiveRatePercent: number | null; // % of scores >= 4
  distribution: ScoreDistributionBucket[];
}

export interface OpenCommentItem {
  id: string;
  questionLabel: string;
  section: string;
  timestamp: string;
  text: string;
}

export interface EgressosHighlight {
  id: string;
  title: string;
  topLabel: string;
  topPercent: number;
  validResponses: number;
  options: OptionFrequency[];
}

export interface IdentifiableRow {
  rowIndex: number;
  timestamp: string;
  values: Record<string, string>;
}

export interface AnalyzedFormDataset {
  formKey: AdminFormKey;
  formLabel: string;
  sourceLabel: string;
  referenceYear: number;
  totalRawRows: number;
  totalResponses: number;
  blankRowsIgnored: number;
  lastResponseDate: string | null;
  overallSatisfactionAverage: number | null;
  overallSatisfactionPercent: number | null;
  piiColumns: string[];
  identifiableRows: IdentifiableRow[];
  sections: Array<{
    name: string;
    questions: AnalyzedQuestion[];
  }>;
  professorRanking: ProfessorRankingItem[];
  egressosHighlights: EgressosHighlight[];
  openComments: OpenCommentItem[];
  openCommentQuestions: string[];
}

/**
 * Converte um link comum do Google Sheets (/spreadsheets/d/ID/edit) em URL CSV via Google Visualization API.
 * Mantém inalteradas URLs já configuradas como gviz/tq, export?format=csv ou Apps Script.
 */
export function normalizeGoogleSheetsCsvUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (
    trimmed.includes('/gviz/tq') ||
    trimmed.includes('output=csv') ||
    trimmed.includes('format=csv') ||
    trimmed.includes('script.google.com')
  ) {
    return trimmed;
  }
  const sheetMatch = trimmed.match(
    /docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,})/
  );
  if (sheetMatch) {
    const gidMatch = trimmed.match(/[?&#]gid=([0-9]+)/);
    const gidParam = gidMatch ? `&gid=${encodeURIComponent(gidMatch[1])}` : '';
    return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetMatch[1])}/gviz/tq?tqx=out:csv${gidParam}`;
  }
  return trimmed;
}

/**
 * Remove qualquer referência a "2025" em nomes de arquivos ou títulos de planilhas para exibição em 2026.
 */
export function sanitizeReferenceYearLabel(text: string): string {
  return text.replace(/(?<!\d)2025(?!\d)/g, String(REFERENCE_YEAR)).trim();
}

export function isPiiHeader(header: string): boolean {
  const clean = normalizeSearchText(header).replace(/\s+/g, ' ');
  if (!clean) return false;
  if (clean.includes('local de trabalho')) return false;
  if (clean.includes('email') || clean.includes('e-mail')) {
    // Exclude questions about email password recovery or institutional email communication channel
    if (
      clean.includes('recuperacao') ||
      clean.includes('senha') ||
      clean.includes('comunicacao')
    ) {
      return false;
    }
    return true;
  }
  if (/^nome\s*:?$/.test(clean) || clean === 'nome completo' || clean === 'nome completo:') {
    return true;
  }
  if (/^telefone\s*:?$/.test(clean) || clean.startsWith('telefone:') || clean.includes('whatsapp') || clean === 'celular' || clean === 'celular:') {
    return true;
  }
  if (clean === 'cpf' || clean === 'cpf:' || clean === 'matricula' || clean === 'matricula:') {
    return true;
  }
  return false;
}

export function isTimestampHeader(header: string): boolean {
  const clean = normalizeSearchText(header);
  return (
    clean.includes('carimbo de data') ||
    clean === 'timestamp' ||
    clean === 'data/hora'
  );
}

export function isMultiSelectHeader(header: string): boolean {
  const clean = normalizeSearchText(header);
  return (
    clean.includes('pode assinalar mais de um') ||
    clean.includes('pode marcar mais de um') ||
    clean.includes('marque quantas') ||
    clean.includes('assinale quantas')
  );
}

export function isOpenTextHeader(header: string): boolean {
  const clean = normalizeSearchText(header).replace(/\s+/g, ' ');
  if (!clean) return false;
  return (
    clean.includes('sugestoes, criticas e elogios') ||
    clean.includes('critica, sugestao ou elogio') ||
    clean.includes('criticas e/ou sugestoes') ||
    clean.includes('do que mais gosta como estudante') ||
    clean === 'comente:' ||
    clean === 'comente' ||
    clean.includes('justifique:') ||
    clean.endsWith('justifique') ||
    clean === 'por que?' ||
    clean === 'por que' ||
    clean.includes('em caso afirmativo especifique') ||
    clean.includes('por que?')
  );
}

/**
 * Identifica se o cabeçalho corresponde a um dos 17 professores oficiais da avaliação discente.
 * Limpa automaticamente o enunciado dos 3 critérios antes de "Alexandre Louzada".
 */
export function matchOfficialProfessor(header: string): string | null {
  const normalizedHeader = normalizeSearchText(header).replace(/\s+/g, ' ');
  if (!normalizedHeader) return null;

  for (const prof of OFFICIAL_PROFESSORS) {
    const normalizedProf = normalizeSearchText(prof);
    if (
      normalizedHeader === normalizedProf ||
      normalizedHeader.endsWith(normalizedProf) ||
      normalizedHeader.includes(normalizedProf)
    ) {
      return prof;
    }
  }
  return null;
}

/**
 * Mapeia respostas numéricas (1..5) ou conceituais/textuais para pontuação de 1 a 5.
 * Desconsidera "Não se aplica", "Não cursei", células vazias e textos não avaliativos.
 */
export function mapResponseToScore(rawValue: string): number | null {
  const trimmed = (rawValue ?? '').trim();
  if (!trimmed) return null;

  const norm = normalizeSearchText(trimmed).replace(/\s+/g, ' ');
  if (
    norm === 'nao se aplica' ||
    norm === 'n/a' ||
    norm === 'na' ||
    norm === 'nao cursei' ||
    norm === 'nao conheco' ||
    norm === 'nao sei' ||
    norm === 'nao opinou' ||
    norm === 'sem resposta' ||
    norm === '-'
  ) {
    return null;
  }

  // Exact numeric 1..5 (supports comma decimal)
  const numericOnly = norm.replace(',', '.');
  if (/^\d+(\.\d+)?$/.test(numericOnly)) {
    const val = Number(numericOnly);
    if (val >= 1 && val <= 5) {
      return val;
    }
    return null;
  }

  // Leading scale digit like "5 - Ótimo" or "4 (Bom)"
  const leadingDigit = norm.match(/^([1-5])\s*[-–:.()]/);
  if (leadingDigit) {
    return Number(leadingDigit[1]);
  }

  // Exact / phrase conceptual mapping (check more specific phrases first)
  if (
    norm.includes('concordo totalmente') ||
    norm.includes('muito satisfeito') ||
    norm.includes('plenamente satisfeito') ||
    norm.includes('otimo') ||
    norm.includes('otima') ||
    norm.includes('excelente') ||
    norm === 'sempre' ||
    norm === 'plenamente' ||
    norm === 'sim, totalmente'
  ) {
    return 5;
  }

  if (
    norm.includes('discordo totalmente') ||
    norm.includes('muito insatisfeito') ||
    norm.includes('pessimo') ||
    norm.includes('pessima') ||
    norm === 'nunca' ||
    norm === 'nao satisfeito'
  ) {
    return 1;
  }

  if (
    norm.includes('pouco satisfeito') ||
    norm.includes('insatisfeito') ||
    norm.includes('discordo') ||
    norm === 'ruim' ||
    norm === 'raramente' ||
    norm === 'fraco' ||
    norm === 'fraca'
  ) {
    return 2;
  }

  if (
    norm.includes('frequentemente') ||
    norm.includes('quase sempre') ||
    norm.includes('concordo') ||
    norm.includes('satisfeito') ||
    norm === 'bom' ||
    norm === 'boa' ||
    norm === 'adequado' ||
    norm === 'adequada'
  ) {
    return 4;
  }

  if (
    norm.includes('as vezes') ||
    norm.includes('parcialmente') ||
    norm.includes('razoavel') ||
    norm === 'regular' ||
    norm === 'neutro' ||
    norm === 'indiferente' ||
    norm === 'medio' ||
    norm === 'media'
  ) {
    return 3;
  }

  return null;
}

const SCORE_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  5: '5 · Ótimo / Sempre',
  4: '4 · Bom / Frequentemente',
  3: '3 · Regular / Às vezes',
  2: '2 · Ruim / Raramente',
  1: '1 · Péssimo / Nunca',
};

function cleanQuestionLabel(rawHeader: string): string {
  // Collapse multiline whitespace cleanly
  let text = rawHeader.replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
  // Remove redundant leading Eixo/Dimensão prefix when followed by the actual question text
  const eixoStripped = text.replace(
    /^Eixo\s+[1-5]\s*:.*?(?:Dimensão(?:\s+\d+)?\s*:[^.?!]*\.)+\s*/i,
    ''
  );
  if (eixoStripped.trim().length >= 12) {
    text = eixoStripped.trim();
  }
  return text.replace(/\s+/g, ' ').trim();
}

function detectEixoHeading(rawHeader: string): string | null {
  const norm = normalizeSearchText(rawHeader).replace(/\s+/g, ' ');
  if (/\beixo\s*1\b/.test(norm)) return 'Eixo 1 · Planejamento e Avaliação';
  if (/\beixo\s*2\b/.test(norm)) return 'Eixo 2 · Desenvolvimento Institucional';
  if (/\beixo\s*3\b/.test(norm)) return 'Eixo 3 · Políticas Acadêmicas';
  if (/\beixo\s*4\b/.test(norm)) return 'Eixo 4 · Políticas de Gestão';
  if (/\beixo\s*5\b/.test(norm)) return 'Eixo 5 · Infraestrutura Física';
  return null;
}

function isProfileQuestion(rawHeader: string): boolean {
  const norm = normalizeSearchText(rawHeader);
  return (
    norm.includes('faixa etaria') ||
    norm.startsWith('sexo') ||
    norm.includes('titulacao') ||
    norm.includes('tempo de experiencia') ||
    norm.includes('quanto tempo trabalha na faeterj') ||
    norm.startsWith('turno') ||
    norm.startsWith('periodo') ||
    norm.includes('situacao profissional') ||
    norm.includes('motivo da escolha') ||
    norm.includes('quantos livros') ||
    norm.includes('vida economica') ||
    norm.includes('estado civil') ||
    norm.includes('dependentes') ||
    norm.startsWith('residencia') ||
    norm.includes('ano de conclusao') ||
    norm.includes('idade quando da conclusao') ||
    norm.includes('quanto tempo voce concluiu') ||
    norm.includes('outro(s) curso(s)') ||
    norm.includes('cursando outro curso') ||
    norm.includes('pos-graduacao') ||
    norm.includes('pos graduacao')
  );
}

function isEgressosCareerQuestion(rawHeader: string): boolean {
  const norm = normalizeSearchText(rawHeader);
  return (
    norm.includes('primeiro emprego') ||
    norm.includes('renda mensal') ||
    norm.includes('especialidade ou area de atuacao') ||
    norm.includes('personalidade juridica') ||
    norm.includes('nome do local de trabalho') ||
    norm.startsWith('cidade:') ||
    norm.startsWith('estado:') ||
    norm.includes('porte da instituicao') ||
    norm.includes('tempo de trabalho na empresa') ||
    norm === 'beneficios' ||
    norm.includes('insercao no mercado') ||
    norm.includes('mantem atualizado')
  );
}

function splitMultiSelectValue(rawValue: string): string[] {
  return rawValue
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function parseTimestampValue(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  // DD/MM/YYYY HH:mm:ss (Brazilian Google Forms format)
  const br = trimmed.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/
  );
  if (br) {
    const [, d, m, y, hh = '0', mm = '0', ss = '0'] = br;
    const dt = new Date(
      Number(y),
      Number(m) - 1,
      Number(d),
      Number(hh),
      Number(mm),
      Number(ss)
    );
    return Number.isNaN(dt.getTime()) ? 0 : dt.getTime();
  }
  const iso = Date.parse(trimmed);
  return Number.isNaN(iso) ? 0 : iso;
}

function buildEgressosHighlights(
  questions: AnalyzedQuestion[]
): EgressosHighlight[] {
  const specs: Array<{ id: string; title: string; match: (h: string) => boolean }> = [
    {
      id: 'recomendacao',
      title: 'Recomendação do Curso',
      match: (h) => h.includes('recomendaria seu curso'),
    },
    {
      id: 'satisfacao',
      title: 'Satisfação com a Formação',
      match: (h) => h.includes('grau de satisfacao com o curso'),
    },
    {
      id: 'primeiro-emprego',
      title: 'Tempo até o 1º Emprego',
      match: (h) => h.includes('primeiro emprego na area'),
    },
    {
      id: 'renda',
      title: 'Faixa de Renda Mensal',
      match: (h) => h.includes('renda mensal'),
    },
    {
      id: 'porte',
      title: 'Porte da Instituição',
      match: (h) => h.includes('porte da instituicao'),
    },
    {
      id: 'tipo-instituicao',
      title: 'Tipo de Instituição',
      match: (h) => h.includes('personalidade juridica'),
    },
    {
      id: 'area-atuacao',
      title: 'Áreas de Atuação',
      match: (h) => h.includes('especialidade ou area de atuacao'),
    },
  ];

  const highlights: EgressosHighlight[] = [];

  for (const spec of specs) {
    const q = questions.find((item) =>
      spec.match(normalizeSearchText(item.rawHeader))
    );
    if (!q) continue;
    const top = q.options[0];
    highlights.push({
      id: spec.id,
      title: spec.title,
      topLabel: top ? top.label : 'Sem respostas registradas',
      topPercent: top ? top.percent : 0,
      validResponses: q.validResponses,
      options: q.options.slice(0, 6),
    });
  }

  return highlights;
}

/**
 * Faz o parse robusto (PapaParse com suporte a cabeçalhos multilinhas e UTF-8)
 * e gera todas as estatísticas, agrupamento por Eixos, LGPD, Ranking Docente e Comentários Abertos.
 */
export function parseAndAnalyzeCsv(
  csvText: string,
  formKey: AdminFormKey,
  formLabel: string,
  sourceLabel = 'Planilha sincronizada'
): AnalyzedFormDataset {
  const sanitizedCsv = csvText.replace(/^\uFEFF/, '');
  const parsed = Papa.parse<string[]>(sanitizedCsv, {
    header: false,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
  });

  const allRows = (parsed.data ?? []).filter(
    (row) => Array.isArray(row) && row.some((cell) => (cell ?? '').trim() !== '')
  );

  if (allRows.length === 0) {
    return {
      formKey,
      formLabel,
      sourceLabel: sanitizeReferenceYearLabel(sourceLabel),
      referenceYear: REFERENCE_YEAR,
      totalRawRows: 0,
      totalResponses: 0,
      blankRowsIgnored: 0,
      lastResponseDate: null,
      overallSatisfactionAverage: null,
      overallSatisfactionPercent: null,
      piiColumns: [],
      identifiableRows: [],
      sections: [],
      professorRanking: [],
      egressosHighlights: [],
      openComments: [],
      openCommentQuestions: [],
    };
  }

  const headers = allRows[0].map((h) => String(h ?? ''));
  const rawDataRows = allRows.slice(1);
  const timestampColIndex = headers.findIndex((h) => isTimestampHeader(h));

  // Separate rows with actual answers from empty timestamp-only test rows
  const dataRows: string[][] = [];
  let blankRowsIgnored = 0;

  for (const row of rawDataRows) {
    const hasAnswer = headers.some((_, idx) => {
      if (idx === timestampColIndex) return false;
      return String(row[idx] ?? '').trim() !== '';
    });
    if (hasAnswer) {
      dataRows.push(row);
    } else {
      blankRowsIgnored += 1;
    }
  }

  // Last response date
  let lastResponseDate: string | null = null;
  let maxTs = -1;
  if (timestampColIndex >= 0) {
    for (const row of dataRows) {
      const rawTs = String(row[timestampColIndex] ?? '').trim();
      if (!rawTs) continue;
      const ms = parseTimestampValue(rawTs);
      if (ms > maxTs) {
        maxTs = ms;
        lastResponseDate = rawTs;
      } else if (maxTs <= 0 && !lastResponseDate) {
        lastResponseDate = rawTs;
      }
    }
  }

  // Track PII columns for LGPD masking
  const piiColIndices: number[] = [];
  const piiColumns: string[] = [];
  headers.forEach((h, idx) => {
    if (isPiiHeader(h)) {
      piiColIndices.push(idx);
      piiColumns.push(cleanQuestionLabel(h));
    }
  });

  const identifiableRows: IdentifiableRow[] =
    piiColIndices.length > 0
      ? dataRows
          .map((row, rowIndex) => {
            const values: Record<string, string> = {};
            let hasAny = false;
            piiColIndices.forEach((colIdx, pos) => {
              const val = String(row[colIdx] ?? '').trim();
              if (val) hasAny = true;
              values[piiColumns[pos]] = val || '—';
            });
            return {
              rowIndex: rowIndex + 1,
              timestamp:
                timestampColIndex >= 0
                  ? String(row[timestampColIndex] ?? '').trim() || '—'
                  : '—',
              values,
              hasAny,
            };
          })
          .filter((item) => item.hasAny)
          .map(({ rowIndex, timestamp, values }) => ({
            rowIndex,
            timestamp,
            values,
          }))
      : [];

  // Process columns
  let currentEixo: string | null = null;
  const analyzedQuestions: AnalyzedQuestion[] = [];
  const openComments: OpenCommentItem[] = [];
  const openCommentQuestionSet = new Set<string>();
  const professorColumns: Array<{ colIndex: number; name: string }> = [];
  const allNumericScores: number[] = [];
  const satisfactionScores: number[] = [];

  for (let colIdx = 0; colIdx < headers.length; colIdx++) {
    const rawHeader = headers[colIdx];
    if (!rawHeader.trim()) continue;
    if (colIdx === timestampColIndex) continue;

    // LGPD: never include PII in charts/stats/open comments
    if (piiColIndices.includes(colIdx)) {
      continue;
    }

    // Discentes: 17 official professor evaluation columns
    if (formKey === 'discentes') {
      const profName = matchOfficialProfessor(rawHeader);
      if (profName) {
        professorColumns.push({ colIndex: colIdx, name: profName });
        continue;
      }
    }

    // Check Eixo marker (always update state machine even if column is an empty divider)
    const detectedEixo = detectEixoHeading(rawHeader);
    if (detectedEixo) {
      currentEixo = detectedEixo;
    }

    const colValues = dataRows
      .map((row) => String(row[colIdx] ?? '').trim())
      .filter((v) => v !== '');

    const normHeader = normalizeSearchText(rawHeader);

    // Pure section header divider (e.g. "Eixo 1: Planejamento..." with no responses and no question mark)
    const isLikelyDividerOnly =
      detectedEixo !== null &&
      colValues.length === 0 &&
      !rawHeader.includes('?') &&
      !normHeader.includes('espacos utilizados') &&
      !normHeader.includes('pode assinalar') &&
      !normHeader.includes('pode marcar') &&
      !normHeader.includes('como voce avalia');

    if (isLikelyDividerOnly) {
      continue;
    }

    // Determine section
    let section: string;
    if (formKey === 'egressos') {
      if (isOpenTextHeader(rawHeader)) {
        section = 'Comentários Abertos';
      } else if (isProfileQuestion(rawHeader)) {
        section = 'Perfil e Formação';
      } else if (isEgressosCareerQuestion(rawHeader)) {
        section = 'Inserção Profissional';
      } else {
        section = 'Avaliação do Curso';
      }
    } else if (isOpenTextHeader(rawHeader)) {
      section = 'Comentários Abertos';
    } else if (currentEixo) {
      section = currentEixo;
    } else if (
      formKey === 'docentes' &&
      (normHeader.includes('divulgacao da autoavaliacao') ||
        normHeader.includes('evidencias de melhorias'))
    ) {
      section = 'Eixo 1 · Planejamento e Avaliação';
    } else if (isProfileQuestion(rawHeader)) {
      section = 'Perfil';
    } else {
      section = 'Autoavaliação';
    }

    const label = cleanQuestionLabel(rawHeader);
    const isOpenText = isOpenTextHeader(rawHeader);

    if (isOpenText) {
      openCommentQuestionSet.add(label);
      dataRows.forEach((row, rIdx) => {
        const text = String(row[colIdx] ?? '').trim();
        if (!text) return;
        const ts =
          timestampColIndex >= 0
            ? String(row[timestampColIndex] ?? '').trim()
            : '';
        openComments.push({
          id: `${colIdx}-${rIdx}`,
          questionLabel: label,
          section,
          timestamp: ts || '—',
          text,
        });
      });
      continue;
    }

    const isMulti = isMultiSelectHeader(rawHeader);
    const counts = new Map<string, number>();
    const questionScores: number[] = [];

    for (const val of colValues) {
      if (isMulti) {
        const tokens = splitMultiSelectValue(val);
        for (const token of tokens) {
          counts.set(token, (counts.get(token) ?? 0) + 1);
        }
      } else {
        counts.set(val, (counts.get(val) ?? 0) + 1);
        const mapped = mapResponseToScore(val);
        if (mapped !== null) {
          questionScores.push(mapped);
        }
      }
    }

    const validResponses = colValues.length;
    const isScaleQuestion =
      !isMulti &&
      questionScores.length > 0 &&
      questionScores.length >= Math.ceil(validResponses * 0.5);

    const averageScore =
      isScaleQuestion && questionScores.length > 0
        ? Number(
            (
              questionScores.reduce((acc, s) => acc + s, 0) /
              questionScores.length
            ).toFixed(2)
          )
        : null;

    if (isScaleQuestion) {
      allNumericScores.push(...questionScores);
      if (normHeader.includes('satisfacao')) {
        satisfactionScores.push(...questionScores);
      }
    }

    const options: OptionFrequency[] = Array.from(counts.entries())
      .map(([optLabel, count]) => ({
        label: optLabel,
        count,
        percent:
          validResponses > 0 ? Math.round((count / validResponses) * 100) : 0,
        numericScore: isScaleQuestion ? mapResponseToScore(optLabel) : null,
      }))
      .sort((a, b) => {
        if (
          isScaleQuestion &&
          a.numericScore !== null &&
          b.numericScore !== null &&
          b.numericScore !== a.numericScore
        ) {
          return b.numericScore - a.numericScore;
        }
        if (b.count !== a.count) return b.count - a.count;
        return a.label.localeCompare(b.label, 'pt-BR');
      });

    analyzedQuestions.push({
      columnIndex: colIdx,
      rawHeader,
      label,
      section,
      isMultiSelect: isMulti,
      isOpenText: false,
      isPii: false,
      isScaleQuestion,
      validResponses,
      averageScore,
      options,
    });
  }

  // Group analyzed questions into ordered sections
  const sectionOrder =
    formKey === 'egressos'
      ? ['Perfil e Formação', 'Avaliação do Curso', 'Inserção Profissional']
      : [
          'Perfil',
          'Autoavaliação',
          'Eixo 1 · Planejamento e Avaliação',
          'Eixo 2 · Desenvolvimento Institucional',
          'Eixo 3 · Políticas Acadêmicas',
          'Eixo 4 · Políticas de Gestão',
          'Eixo 5 · Infraestrutura Física',
        ];

  const sectionMap = new Map<string, AnalyzedQuestion[]>();
  for (const q of analyzedQuestions) {
    const list = sectionMap.get(q.section) ?? [];
    list.push(q);
    sectionMap.set(q.section, list);
  }

  const sections: Array<{ name: string; questions: AnalyzedQuestion[] }> = [];
  for (const name of sectionOrder) {
    const qs = sectionMap.get(name);
    if (qs && qs.length > 0) {
      sections.push({ name, questions: qs });
      sectionMap.delete(name);
    }
  }
  for (const [name, qs] of sectionMap.entries()) {
    if (qs.length > 0) {
      sections.push({ name, questions: qs });
    }
  }

  // Professor Ranking (Discentes)
  const professorRanking: ProfessorRankingItem[] = professorColumns
    .map(({ colIndex, name }) => {
      const scores: number[] = [];
      const bucketCounts: Record<1 | 2 | 3 | 4 | 5, number> = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
      };

      for (const row of dataRows) {
        const raw = String(row[colIndex] ?? '').trim();
        const mapped = mapResponseToScore(raw);
        if (mapped === null) continue;
        scores.push(mapped);
        const rounded = Math.min(5, Math.max(1, Math.round(mapped))) as
          | 1
          | 2
          | 3
          | 4
          | 5;
        bucketCounts[rounded] += 1;
      }

      const totalEvaluations = scores.length;
      const averageScore =
        totalEvaluations > 0
          ? Number(
              (scores.reduce((acc, n) => acc + n, 0) / totalEvaluations).toFixed(
                2
              )
            )
          : null;
      const positiveCount = bucketCounts[4] + bucketCounts[5];
      const positiveRatePercent =
        totalEvaluations > 0
          ? Math.round((positiveCount / totalEvaluations) * 100)
          : null;

      const distribution: ScoreDistributionBucket[] = ([5, 4, 3, 2, 1] as const).map(
        (score) => ({
          score,
          label: SCORE_LABELS[score],
          count: bucketCounts[score],
          percent:
            totalEvaluations > 0
              ? Math.round((bucketCounts[score] / totalEvaluations) * 100)
              : 0,
        })
      );

      return {
        rank: 0,
        name,
        totalEvaluations,
        averageScore,
        positiveRatePercent,
        distribution,
      };
    })
    .sort((a, b) => {
      const aAvg = a.averageScore ?? -1;
      const bAvg = b.averageScore ?? -1;
      if (bAvg !== aAvg) return bAvg - aAvg;
      if (b.totalEvaluations !== a.totalEvaluations) {
        return b.totalEvaluations - a.totalEvaluations;
      }
      return a.name.localeCompare(b.name, 'pt-BR');
    })
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  // Overall satisfaction average (prefer explicit satisfaction questions, fallback to all scale questions)
  const scorePool =
    satisfactionScores.length > 0 ? satisfactionScores : allNumericScores;
  const overallSatisfactionAverage =
    scorePool.length > 0
      ? Number(
          (scorePool.reduce((acc, s) => acc + s, 0) / scorePool.length).toFixed(2)
        )
      : null;
  const overallSatisfactionPercent =
    overallSatisfactionAverage !== null
      ? Math.round((overallSatisfactionAverage / 5) * 100)
      : null;

  const egressosHighlights =
    formKey === 'egressos' ? buildEgressosHighlights(analyzedQuestions) : [];

  return {
    formKey,
    formLabel,
    sourceLabel: sanitizeReferenceYearLabel(sourceLabel),
    referenceYear: REFERENCE_YEAR,
    totalRawRows: rawDataRows.length,
    totalResponses: dataRows.length,
    blankRowsIgnored,
    lastResponseDate,
    overallSatisfactionAverage,
    overallSatisfactionPercent,
    piiColumns,
    identifiableRows,
    sections,
    professorRanking,
    egressosHighlights,
    openComments,
    openCommentQuestions: Array.from(openCommentQuestionSet),
  };
}
