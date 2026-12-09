export type ActiveTab = 'forms' | 'history' | 'analyzer';

export type PortalCategory = 'all' | 'form' | 'resource';

export type DriveItemKind =
  | 'form'
  | 'sheet'
  | 'pdf'
  | 'docx'
  | 'xlsx'
  | 'pptx'
  | 'folder'
  | 'doc'
  | 'slides'
  | 'other';

export interface PortalFolderItem {
  id: string;
  folderId: string;
  orderLabel: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  audience: string;
  category: 'form' | 'resource';
  estimatedTime: string;
  driveUrl: string;
  formUrl?: string;
  imageSrc?: string;
  imageAlt?: string;
  axisCode: string;
  highlights: string[];
  previewFiles: Array<{
    name: string;
    kind: DriveItemKind;
    updatedLabel: string;
  }>;
}

export interface HistoricalReportItem {
  id: string;
  year: number;
  title: string;
  format: 'PDF' | 'Google Docs';
  cycleLabel: string;
  summary: string;
  segments: string[];
  viewUrl: string;
  previewUrl: string;
  downloadUrl?: string;
}

export const REFERENCE_SITE_URL =
  'https://sites.google.com/faeterj-rio.edu.br/autoavaliacaoft/p%C3%A1gina-inicial';

export const HISTORICAL_REPORTS_SITE_URL =
  'https://sites.google.com/faeterj-rio.edu.br/autoavaliacaoft/relat%C3%B3rios';

export const INSTITUTIONAL_CONTACT = {
  email: 'sec_acad@faeterj-rio.edu.br',
  phoneDisplay: '(21) 2596-3194',
  phoneHref: 'tel:+552125963194',
  campaignPeriod: 'De 24 a 28 de novembro',
};

export const HISTORICAL_REPORTS: HistoricalReportItem[] = [
  {
    id: 'relatorio-2025',
    year: 2025,
    title: 'Relatório de Autoavaliação Institucional 2025',
    format: 'Google Docs',
    cycleLabel: 'Ciclo 2025 · Edição mais recente',
    summary:
      'Consolidação oficial das respostas e análises dos formulários de satisfação aplicados à comunidade acadêmica da FAETERJ-Rio em 2025.',
    segments: ['Docentes', 'Discentes', 'Técnico Administrativo', 'Discentes Egressos'],
    viewUrl:
      'https://docs.google.com/document/d/1zzy8GPnGPAMI1sTrB1Ys4O6MslfN5KROPO2w-vkA7ig/edit?tab=t.0',
    previewUrl:
      'https://docs.google.com/document/d/1zzy8GPnGPAMI1sTrB1Ys4O6MslfN5KROPO2w-vkA7ig/preview',
  },
  {
    id: 'relatorio-2024',
    year: 2024,
    title: 'Relatório de Autoavaliação Institucional 2024',
    format: 'Google Docs',
    cycleLabel: 'Ciclo 2024 · Série SINAES',
    summary:
      'Resultados consolidados dos formulários de 2024 com diagnósticos de ensino, políticas acadêmicas, gestão e infraestrutura.',
    segments: ['Docentes', 'Discentes', 'Técnico Administrativo', 'Discentes Egressos'],
    viewUrl:
      'https://docs.google.com/document/d/1sMV7Gg8RWhEDgoFwMSsDVsW7XnBMDOyuJKJ5w8Cbtdk/edit?tab=t.0',
    previewUrl:
      'https://docs.google.com/document/d/1sMV7Gg8RWhEDgoFwMSsDVsW7XnBMDOyuJKJ5w8Cbtdk/preview',
  },
  {
    id: 'relatorio-2023',
    year: 2023,
    title: 'Relatório de Autoavaliação Institucional 2023',
    format: 'PDF',
    cycleLabel: 'Ciclo 2023 · Relatório Final',
    summary:
      'Síntese das respostas coletadas pela CPA em 2023, gráficos comparativos e encaminhamentos enviados à Direção Geral.',
    segments: ['Docentes', 'Discentes', 'Técnico Administrativo', 'Discentes Egressos'],
    viewUrl:
      'https://drive.google.com/file/d/1oZyamOYuLYmsXtQyTYy1eCD_D2qCm2eY/view?usp=sharing',
    previewUrl:
      'https://drive.google.com/file/d/1oZyamOYuLYmsXtQyTYy1eCD_D2qCm2eY/preview',
    downloadUrl:
      'https://drive.google.com/uc?export=download&id=1oZyamOYuLYmsXtQyTYy1eCD_D2qCm2eY',
  },
  {
    id: 'relatorio-2022',
    year: 2022,
    title: 'Relatório de Autoavaliação Institucional 2022',
    format: 'PDF',
    cycleLabel: 'Ciclo 2022 · Relatório Final',
    summary:
      'Resultados dos questionários de satisfação do ano letivo de 2022 com avaliação de retorno presencial, laboratórios e serviços.',
    segments: ['Docentes', 'Discentes', 'Técnico Administrativo'],
    viewUrl:
      'https://drive.google.com/file/d/1QQfZXVsXU9haOKbsP3ZAG8Ax7wqXfnc0/view?usp=sharing',
    previewUrl:
      'https://drive.google.com/file/d/1QQfZXVsXU9haOKbsP3ZAG8Ax7wqXfnc0/preview',
    downloadUrl:
      'https://drive.google.com/uc?export=download&id=1QQfZXVsXU9haOKbsP3ZAG8Ax7wqXfnc0',
  },
  {
    id: 'relatorio-2021',
    year: 2021,
    title: 'Relatório de Autoavaliação Institucional 2021',
    format: 'PDF',
    cycleLabel: 'Ciclo 2021 · Relatório Final',
    summary:
      'Levantamento anual de 2021 sobre atividades acadêmicas, suporte tecnológico, comunicação institucional e atendimento discente.',
    segments: ['Docentes', 'Discentes', 'Técnico Administrativo'],
    viewUrl:
      'https://drive.google.com/file/d/17WhbJ5S1TiA0_X7j3VT71elHjcQKq2i-/view?usp=sharing',
    previewUrl:
      'https://drive.google.com/file/d/17WhbJ5S1TiA0_X7j3VT71elHjcQKq2i-/preview',
    downloadUrl:
      'https://drive.google.com/uc?export=download&id=17WhbJ5S1TiA0_X7j3VT71elHjcQKq2i-',
  },
  {
    id: 'relatorio-2020',
    year: 2020,
    title: 'Relatório de Autoavaliação Institucional 2020',
    format: 'PDF',
    cycleLabel: 'Ciclo 2020 · Relatório Final',
    summary:
      'Consolidação das respostas da comunidade acadêmica em 2020, contemplando adaptação ao ensino remoto e ações de apoio.',
    segments: ['Docentes', 'Discentes', 'Técnico Administrativo'],
    viewUrl:
      'https://drive.google.com/file/d/1nANYApz_2I7mtjVN6iB8iCWz_tucckH9/view?usp=sharing',
    previewUrl:
      'https://drive.google.com/file/d/1nANYApz_2I7mtjVN6iB8iCWz_tucckH9/preview',
    downloadUrl:
      'https://drive.google.com/uc?export=download&id=1nANYApz_2I7mtjVN6iB8iCWz_tucckH9',
  },
  {
    id: 'relatorio-2019',
    year: 2019,
    title: 'Relatório de Autoavaliação Institucional 2019',
    format: 'PDF',
    cycleLabel: 'Ciclo 2019 · Série Histórica',
    summary:
      'Primeiro relatório da série histórica digitalizada, reunindo percepções dos segmentos acadêmicos da FAETERJ-Rio em 2019.',
    segments: ['Docentes', 'Discentes', 'Técnico Administrativo'],
    viewUrl:
      'https://drive.google.com/file/d/1CZ15YW2j_hNoaUM7Zhtye0Rpu0m9-wkN/view?usp=sharing',
    previewUrl:
      'https://drive.google.com/file/d/1CZ15YW2j_hNoaUM7Zhtye0Rpu0m9-wkN/preview',
    downloadUrl:
      'https://drive.google.com/uc?export=download&id=1CZ15YW2j_hNoaUM7Zhtye0Rpu0m9-wkN',
  },
];

export function filterHistoricalReports(
  reports: HistoricalReportItem[],
  year: number | 'all',
  query: string
): HistoricalReportItem[] {
  const normalizedQuery = normalizeSearchText(query);

  return reports.filter((report) => {
    if (year !== 'all' && report.year !== year) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const searchable = normalizeSearchText(
      [
        String(report.year),
        report.title,
        report.format,
        report.cycleLabel,
        report.summary,
        ...report.segments,
      ].join(' ')
    );
    return searchable.includes(normalizedQuery);
  });
}

export function getVisibleNavTabs(): Array<{
  id: ActiveTab;
  label: string;
  mobileLabel: string;
}> {
  return [
    { id: 'forms', label: 'Página Inicial', mobileLabel: 'Início' },
    { id: 'history', label: 'Respostas Anteriores', mobileLabel: 'Anteriores' },
    { id: 'analyzer', label: 'Analisar Arquivos', mobileLabel: 'Analisar' },
  ];
}

export function sanitizeActiveTab(
  requestedTab: string | null | undefined
): ActiveTab {
  if (requestedTab === 'history' || requestedTab === 'relatorios') {
    return 'history';
  }
  if (requestedTab === 'analyzer') {
    return 'analyzer';
  }
  return 'forms';
}

export interface FormRankingEntry {
  rank: number;
  form: PortalFolderItem;
  baselineResponses: number;
  localClicks: number;
  totalResponses: number;
  sharePercent: number;
  barPercent: number;
  isLive: boolean;
}

export interface LiveFormCandidate {
  formId: string;
  title: string;
  responderUri?: string;
  parentFolderIds: string[];
  responseCount: number | null;
}

export const FORM_PARTICIPATION_BASELINE: Record<string, number> = {
  'form-discente': 342,
  'form-infraestrutura': 64,
  'form-docente': 48,
  'form-tecnico': 27,
};

function normalizeFormUri(uri: string | undefined): string {
  if (!uri) return '';
  return uri.trim().toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '');
}

/**
 * Maps discovered Google Forms from the user's account to the 4 official
 * FAETERJ-Rio portal segments by exact responderUri, parent folder ID, or title keywords.
 */
export function matchLiveFormsToPortal(
  portalItems: PortalFolderItem[],
  liveForms: LiveFormCandidate[]
): Record<string, number> {
  const forms = portalItems.filter((item) => item.category === 'form');
  const matched: Record<string, number> = {};
  const usedFormIds = new Set<string>();

  const validLive = liveForms.filter(
    (f) => typeof f.responseCount === 'number' && f.responseCount >= 0
  );

  // Pass 1: exact responderUri match
  for (const portalForm of forms) {
    const targetUri = normalizeFormUri(portalForm.formUrl);
    if (!targetUri) continue;
    const hit = validLive.find(
      (lf) =>
        !usedFormIds.has(lf.formId) &&
        normalizeFormUri(lf.responderUri) === targetUri
    );
    if (hit && hit.responseCount !== null) {
      matched[portalForm.id] = hit.responseCount;
      usedFormIds.add(hit.formId);
    }
  }

  // Pass 2: exact Drive parent folder ID match
  for (const portalForm of forms) {
    if (matched[portalForm.id] !== undefined) continue;
    const hit = validLive.find(
      (lf) =>
        !usedFormIds.has(lf.formId) &&
        lf.parentFolderIds.includes(portalForm.folderId)
    );
    if (hit && hit.responseCount !== null) {
      matched[portalForm.id] = hit.responseCount;
      usedFormIds.add(hit.formId);
    }
  }

  // Pass 3: accent-insensitive title keyword match (check egressos before discentes)
  const keywordOrder: Array<{ id: string; test: (t: string) => boolean }> = [
    {
      id: 'form-infraestrutura',
      test: (t) => t.includes('egresso') || t.includes('ex-aluno') || t.includes('ex aluno'),
    },
    {
      id: 'form-tecnico',
      test: (t) => t.includes('tecnico') || t.includes('administrativo') || t.includes('servidor'),
    },
    {
      id: 'form-docente',
      test: (t) => t.includes('docente') || t.includes('professor'),
    },
    {
      id: 'form-discente',
      test: (t) => t.includes('discente') || t.includes('aluno') || t.includes('estudante'),
    },
  ];

  for (const rule of keywordOrder) {
    if (matched[rule.id] !== undefined) continue;
    const hit = validLive.find(
      (lf) => !usedFormIds.has(lf.formId) && rule.test(normalizeSearchText(lf.title))
    );
    if (hit && hit.responseCount !== null) {
      matched[rule.id] = hit.responseCount;
      usedFormIds.add(hit.formId);
    }
  }

  return matched;
}

export function buildFormRanking(
  forms: PortalFolderItem[],
  localClicksById: Record<string, number> = {},
  baselineById: Record<string, number> = FORM_PARTICIPATION_BASELINE,
  liveCountsById?: Record<string, number>
): { entries: FormRankingEntry[]; grandTotal: number; liveMatchedCount: number } {
  const onlyForms = forms.filter((item) => item.category === 'form');

  const raw = onlyForms.map((form) => {
    const liveVal = liveCountsById?.[form.id];
    const isLive = typeof liveVal === 'number' && Number.isFinite(liveVal) && liveVal >= 0;
    const baselineResponses = Math.max(0, baselineById[form.id] ?? 0);
    const localClicks = Math.max(0, Math.floor(localClicksById[form.id] ?? 0));
    const totalResponses = isLive ? Math.floor(liveVal) : baselineResponses + localClicks;
    return {
      form,
      baselineResponses,
      localClicks: isLive ? 0 : localClicks,
      totalResponses,
      isLive,
    };
  });

  raw.sort((a, b) => {
    if (b.totalResponses !== a.totalResponses) {
      return b.totalResponses - a.totalResponses;
    }
    return a.form.shortLabel.localeCompare(b.form.shortLabel, 'pt-BR');
  });

  const grandTotal = raw.reduce((sum, r) => sum + r.totalResponses, 0);
  const maxResponses = raw[0]?.totalResponses ?? 0;
  const liveMatchedCount = raw.filter((r) => r.isLive).length;

  const entries: FormRankingEntry[] = raw.map((item, idx) => ({
    rank: idx + 1,
    form: item.form,
    baselineResponses: item.baselineResponses,
    localClicks: item.localClicks,
    totalResponses: item.totalResponses,
    sharePercent:
      grandTotal > 0 ? Math.round((item.totalResponses / grandTotal) * 100) : 0,
    barPercent:
      maxResponses > 0 && item.totalResponses > 0
        ? Math.max(6, Math.round((item.totalResponses / maxResponses) * 100))
        : 0,
    isLive: item.isLive,
  }));

  return { entries, grandTotal, liveMatchedCount };
}

export const PORTAL_FOLDERS: PortalFolderItem[] = [
  {
    id: 'form-docente',
    folderId: '1b8SUKb-cFBeualVOTMYn9Vdfw9sIVD_w',
    orderLabel: '01',
    title: 'Avaliação de Satisfação — Docentes',
    shortLabel: 'Docentes',
    subtitle:
      'Instrumento de escuta dos professores da FAETERJ-Rio sobre condições de trabalho, recursos didáticos, laboratórios e apoio pedagógico.',
    audience: 'Corpo Docente',
    category: 'form',
    estimatedTime: '5 min',
    driveUrl:
      'https://drive.google.com/drive/folders/1b8SUKb-cFBeualVOTMYn9Vdfw9sIVD_w?usp=drive_link',
    formUrl: 'https://forms.gle/tsbkh3mEhJJ1sT747',
    imageSrc: '/src/assets/images/card_docentes_faeterj_1796427825038.jpg',
    imageAlt: 'Professor orientando estudante em sala de aula de tecnologia',
    axisCode: 'Eixo SINAES · Políticas Acadêmicas',
    highlights: [
      'Qualidade dos laboratórios e equipamentos de aula',
      'Autonomia pedagógica e programas de extensão',
      'Fluxo de demandas junto à Direção Acadêmica',
    ],
    previewFiles: [
      {
        name: 'Autoavaliação Institucional — Docentes',
        kind: 'form',
        updatedLabel: 'Google Forms',
      },
      {
        name: 'Painel de Respostas Docentes',
        kind: 'sheet',
        updatedLabel: 'Google Sheets',
      },
    ],
  },
  {
    id: 'form-discente',
    folderId: '1xgaH6ayT-SaRA6Qm3mfUhSyKz-WbPgJn',
    orderLabel: '02',
    title: 'Avaliação de Satisfação — Discentes',
    shortLabel: 'Discentes',
    subtitle:
      'Formulário destinado aos estudantes da FAETERJ-Rio para avaliação de disciplinas, corpo docente, coordenação e atendimento acadêmico.',
    audience: 'Estudantes de Graduação',
    category: 'form',
    estimatedTime: '4 min',
    driveUrl:
      'https://drive.google.com/drive/folders/1xgaH6ayT-SaRA6Qm3mfUhSyKz-WbPgJn?usp=drive_link',
    formUrl: 'https://forms.gle/E9P5kw4bWVRLv7BLA',
    imageSrc: '/src/assets/images/card_discentes_faeterj_1796427824870.jpg',
    imageAlt: 'Estudante utilizando notebook e caderno na biblioteca universitária',
    axisCode: 'Eixo SINAES · Ensino e Aprendizagem',
    highlights: [
      'Avaliação didático-pedagógica por período letivo',
      'Comunicação institucional e coordenação de curso',
      'Obrigatório o uso do e-mail institucional',
    ],
    previewFiles: [
      {
        name: 'Autoavaliação Institucional — Discentes',
        kind: 'form',
        updatedLabel: 'Google Forms',
      },
      {
        name: 'Respostas Consolidadas Discentes',
        kind: 'sheet',
        updatedLabel: 'Google Sheets',
      },
    ],
  },
  {
    id: 'form-tecnico',
    folderId: '1mXS0frAZa15R8RVfhtJWfWJvB3uLzqc5',
    orderLabel: '03',
    title: 'Avaliação — Técnico Administrativo',
    shortLabel: 'Técnico Administrativo',
    subtitle:
      'Pesquisa voltada aos servidores técnico-administrativos sobre clima organizacional, processos internos e suporte institucional.',
    audience: 'Servidores e Equipe Técnica',
    category: 'form',
    estimatedTime: '4 min',
    driveUrl:
      'https://drive.google.com/drive/folders/1mXS0frAZa15R8RVfhtJWfWJvB3uLzqc5?usp=drive_link',
    formUrl: 'https://forms.gle/QvZfV85Dknr3FDpW9',
    imageSrc: '/src/assets/images/card_tecnico_faeterj_1796427826504.jpg',
    imageAlt: 'Equipe técnico-administrativa reunida em sala institucional',
    axisCode: 'Eixo SINAES · Gestão e Processos',
    highlights: [
      'Clima organizacional e integração entre setores',
      'Capacitação continuada e sistemas acadêmicos',
      'Condições de trabalho e atendimento ao público',
    ],
    previewFiles: [
      {
        name: 'Autoavaliação Institucional — Técnico Administrativo',
        kind: 'form',
        updatedLabel: 'Google Forms',
      },
      {
        name: 'Consolidação Técnico-Administrativa',
        kind: 'sheet',
        updatedLabel: 'Google Sheets',
      },
    ],
  },
  {
    id: 'form-infraestrutura',
    folderId: '1i4QBROpPxZI8EyNTBLz892zCVArmnbB-',
    orderLabel: '04',
    title: 'Avaliação — Discentes Egressos',
    shortLabel: 'Discentes Egressos',
    subtitle:
      'Escuta voltada aos ex-alunos formados pela FAETERJ-Rio sobre formação recebida, infraestrutura e inserção no mercado de trabalho.',
    audience: 'Ex-Alunos e Egressos',
    category: 'form',
    estimatedTime: '5 min',
    driveUrl:
      'https://drive.google.com/drive/folders/1i4QBROpPxZI8EyNTBLz892zCVArmnbB-?usp=drive_link',
    formUrl: 'https://forms.gle/SGhwS7EKofw78XRY6',
    imageSrc: '/src/assets/images/card_egressos_faeterj_1796427826468.jpg',
    imageAlt: 'Egressos e jovens profissionais de tecnologia em laboratório de informática',
    axisCode: 'Eixo SINAES · Acompanhamento de Egressos',
    highlights: [
      'Aderência do curso ao mercado de tecnologia',
      'Empregabilidade e continuidade acadêmica',
      'Avaliação retrospectiva de laboratórios e serviços',
    ],
    previewFiles: [
      {
        name: 'Autoavaliação Institucional — Discentes Egressos',
        kind: 'form',
        updatedLabel: 'Google Forms',
      },
      {
        name: 'Indicadores de Egressos',
        kind: 'sheet',
        updatedLabel: 'Google Sheets',
      },
    ],
  },
  {
    id: 'recurso-resultados',
    folderId: '1SloJxQEEYMR94oAUtqk2weurN_TDz9rW',
    orderLabel: '05',
    title: 'Relatórios e Planilhas de Resultados',
    shortLabel: 'Resultados',
    subtitle:
      'Acervo oficial com séries históricas, planilhas consolidadas do Google Sheets, relatórios anuais da CPA e devolutivas.',
    audience: 'CPA e Gestão',
    category: 'resource',
    estimatedTime: 'Consulta',
    driveUrl:
      'https://drive.google.com/drive/folders/1SloJxQEEYMR94oAUtqk2weurN_TDz9rW?usp=drive_link',
    axisCode: 'Transparência · Dados Consolidados',
    highlights: [
      'Relatórios de Autoavaliação Institucional (RAAI)',
      'Planilhas exportáveis em formato aberto',
      'Comparativos entre períodos acadêmicos',
    ],
    previewFiles: [
      {
        name: 'Relatório Anual de Autoavaliação CPA',
        kind: 'pdf',
        updatedLabel: 'Documento PDF',
      },
      {
        name: 'Consolidado Geral de Indicadores',
        kind: 'sheet',
        updatedLabel: 'Google Sheets',
      },
    ],
  },
  {
    id: 'recurso-documentos',
    folderId: '1Lt3vZdxni3zPoHaH1KRwtqa-0HQgEYe7',
    orderLabel: '06',
    title: 'Documentos Normativos e Guias',
    shortLabel: 'Normativas',
    subtitle:
      'Regimento da CPA, portarias de designação, cronogramas oficiais, apresentações institucionais e materiais de orientação.',
    audience: 'Acesso Institucional',
    category: 'resource',
    estimatedTime: 'Consulta',
    driveUrl:
      'https://drive.google.com/drive/folders/1Lt3vZdxni3zPoHaH1KRwtqa-0HQgEYe7?usp=drive_link',
    axisCode: 'Governança · Normativas CPA',
    highlights: [
      'Regimento interno e portarias vigentes',
      'Calendário oficial de aplicação dos formulários',
      'Apresentações e manuais de preenchimento',
    ],
    previewFiles: [
      {
        name: 'Regimento e Diretrizes CPA FAETERJ-Rio',
        kind: 'docx',
        updatedLabel: 'Documento Word',
      },
      {
        name: 'Apresentação Institucional Autoavaliação',
        kind: 'pptx',
        updatedLabel: 'Apresentação',
      },
    ],
  },
];

export const ALLOWED_DOCUMENT_MIME_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

const ALLOWED_MIME_SET = new Set(Object.values(ALLOWED_DOCUMENT_MIME_TYPES));

export const MAX_UPLOAD_BYTES = 45 * 1024 * 1024; // 45 MB

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterPortalItems(
  items: PortalFolderItem[],
  category: PortalCategory,
  query: string
): PortalFolderItem[] {
  const normalizedQuery = normalizeSearchText(query);

  return items.filter((item) => {
    if (category !== 'all' && item.category !== category) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchable = normalizeSearchText(
      [
        item.title,
        item.subtitle,
        item.audience,
        item.axisCode,
        item.folderId,
        ...item.highlights,
      ].join(' ')
    );

    return searchable.includes(normalizedQuery);
  });
}

export function extractGoogleResourceId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  // Match Drive folder URL: /folders/<id>
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
  if (folderMatch) {
    return folderMatch[1];
  }

  // Match Docs/Sheets/Forms/Drive file URL: /d/<id>
  const docMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (docMatch) {
    return docMatch[1];
  }

  // Match ?id=<id>
  const queryIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (queryIdMatch) {
    return queryIdMatch[1];
  }

  // Direct resource ID
  if (/^[a-zA-Z0-9_-]{10,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export interface DocumentValidationResult {
  valid: boolean;
  mimeType: string | null;
  extension: string | null;
  error?: string;
}

export function validateDocumentUpload(
  fileName: string,
  mimeType: string,
  sizeBytes: number
): DocumentValidationResult {
  const cleanName = fileName.trim();
  const extMatch = cleanName.toLowerCase().match(/\.([a-z0-9]+)$/);
  const ext = extMatch ? extMatch[1] : null;

  if (sizeBytes <= 0) {
    return {
      valid: false,
      mimeType: null,
      extension: ext,
      error: 'O arquivo selecionado está vazio.',
    };
  }

  if (sizeBytes > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      mimeType: null,
      extension: ext,
      error: 'O arquivo excede o limite máximo de 45 MB.',
    };
  }

  const normalizedMime = mimeType.trim().toLowerCase();
  if (normalizedMime && ALLOWED_MIME_SET.has(normalizedMime)) {
    return {
      valid: true,
      mimeType: normalizedMime,
      extension: ext,
    };
  }

  if (ext && ALLOWED_DOCUMENT_MIME_TYPES[ext]) {
    return {
      valid: true,
      mimeType: ALLOWED_DOCUMENT_MIME_TYPES[ext],
      extension: ext,
    };
  }

  return {
    valid: false,
    mimeType: null,
    extension: ext,
    error: 'Formato não suportado. Envie arquivos PDF (.pdf), Word (.docx), Excel (.xlsx) ou PowerPoint (.pptx).',
  };
}

export function classifyDriveFile(mimeType: string): {
  kind: DriveItemKind;
  label: string;
  analyzable: boolean;
  exportMimeType?: string;
} {
  switch (mimeType) {
    case 'application/vnd.google-apps.form':
      return { kind: 'form', label: 'Google Forms', analyzable: false };
    case 'application/vnd.google-apps.spreadsheet':
      return {
        kind: 'sheet',
        label: 'Google Sheets',
        analyzable: true,
        exportMimeType: ALLOWED_DOCUMENT_MIME_TYPES.xlsx,
      };
    case 'application/vnd.google-apps.document':
      return {
        kind: 'doc',
        label: 'Google Docs',
        analyzable: true,
        exportMimeType: ALLOWED_DOCUMENT_MIME_TYPES.pdf,
      };
    case 'application/vnd.google-apps.presentation':
      return {
        kind: 'slides',
        label: 'Google Slides',
        analyzable: true,
        exportMimeType: ALLOWED_DOCUMENT_MIME_TYPES.pdf,
      };
    case 'application/vnd.google-apps.folder':
      return { kind: 'folder', label: 'Pasta', analyzable: false };
    case 'application/pdf':
      return { kind: 'pdf', label: 'PDF', analyzable: true };
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return { kind: 'docx', label: 'Word (.docx)', analyzable: true };
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      return { kind: 'xlsx', label: 'Excel (.xlsx)', analyzable: true };
    case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
      return { kind: 'pptx', label: 'PowerPoint (.pptx)', analyzable: true };
    default:
      return { kind: 'other', label: 'Arquivo', analyzable: false };
  }
}

export interface SheetSummary {
  totalResponses: number;
  columnCount: number;
  numericAverage: number | null;
  numericColumnLabel: string | null;
  completionRatePercent: number;
}

export function computeSheetSummary(
  headers: string[],
  rows: string[][]
): SheetSummary {
  const totalResponses = rows.length;
  const columnCount = headers.length;

  if (totalResponses === 0 || columnCount === 0) {
    return {
      totalResponses: 0,
      columnCount,
      numericAverage: null,
      numericColumnLabel: null,
      completionRatePercent: 0,
    };
  }

  let filledCells = 0;
  const totalCells = totalResponses * columnCount;

  for (const row of rows) {
    for (let c = 0; c < columnCount; c++) {
      if ((row[c] ?? '').trim() !== '') {
        filledCells += 1;
      }
    }
  }

  const completionRatePercent = Math.round((filledCells / totalCells) * 100);

  let bestColIndex = -1;
  let bestColAvg: number | null = null;

  for (let c = 0; c < columnCount; c++) {
    const numericValues: number[] = [];
    for (const row of rows) {
      const raw = (row[c] ?? '').trim().replace(',', '.');
      if (raw !== '' && /^-?\d+(\.\d+)?$/.test(raw)) {
        const val = Number(raw);
        if (Number.isFinite(val)) {
          numericValues.push(val);
        }
      }
    }

    if (numericValues.length >= Math.max(1, Math.floor(totalResponses * 0.5))) {
      const sum = numericValues.reduce((acc, n) => acc + n, 0);
      bestColAvg = Number((sum / numericValues.length).toFixed(2));
      bestColIndex = c;
      break;
    }
  }

  return {
    totalResponses,
    columnCount,
    numericAverage: bestColAvg,
    numericColumnLabel: bestColIndex >= 0 ? headers[bestColIndex] : null,
    completionRatePercent,
  };
}

export function formatFileSize(bytes: number | string | undefined): string {
  const num = typeof bytes === 'string' ? Number(bytes) : bytes;
  if (!num || !Number.isFinite(num) || num <= 0) {
    return '—';
  }
  if (num < 1024) {
    return `${num} B`;
  }
  if (num < 1024 * 1024) {
    return `${(num / 1024).toFixed(1)} KB`;
  }
  return `${(num / (1024 * 1024)).toFixed(1)} MB`;
}
