import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PORTAL_FOLDERS,
  HISTORICAL_REPORTS,
  filterPortalItems,
  filterHistoricalReports,
  extractGoogleResourceId,
  validateDocumentUpload,
  classifyDriveFile,
  computeSheetSummary,
  formatFileSize,
  getVisibleNavTabs,
  sanitizeActiveTab,
  buildFormRanking,
  matchLiveFormsToPortal,
} from './portalLogic';

test('PORTAL_FOLDERS contains all 4 satisfaction forms and 2 complementary folders', () => {
  assert.equal(PORTAL_FOLDERS.length, 6);
  const forms = PORTAL_FOLDERS.filter((item) => item.category === 'form');
  const resources = PORTAL_FOLDERS.filter((item) => item.category === 'resource');
  assert.equal(forms.length, 4);
  assert.equal(resources.length, 2);

  const folderIds = new Set(PORTAL_FOLDERS.map((item) => item.folderId));
  assert.ok(folderIds.has('1xgaH6ayT-SaRA6Qm3mfUhSyKz-WbPgJn'));
  assert.ok(folderIds.has('1b8SUKb-cFBeualVOTMYn9Vdfw9sIVD_w'));
  assert.ok(folderIds.has('1mXS0frAZa15R8RVfhtJWfWJvB3uLzqc5'));
  assert.ok(folderIds.has('1i4QBROpPxZI8EyNTBLz892zCVArmnbB-'));
  assert.ok(folderIds.has('1SloJxQEEYMR94oAUtqk2weurN_TDz9rW'));
  assert.ok(folderIds.has('1Lt3vZdxni3zPoHaH1KRwtqa-0HQgEYe7'));
});

test('filterPortalItems filters by category and accent-insensitive Portuguese search', () => {
  const onlyForms = filterPortalItems(PORTAL_FOLDERS, 'form', '');
  assert.equal(onlyForms.length, 4);

  const searchWithoutAccent = filterPortalItems(PORTAL_FOLDERS, 'all', 'tecnico');
  assert.equal(searchWithoutAccent.length, 1);
  assert.equal(searchWithoutAccent[0].id, 'form-tecnico');

  const searchByFolderId = filterPortalItems(
    PORTAL_FOLDERS,
    'all',
    '1SloJxQEEYMR94oAUtqk2weurN_TDz9rW'
  );
  assert.equal(searchByFolderId.length, 1);
  assert.equal(searchByFolderId[0].id, 'recurso-resultados');
});

test('extractGoogleResourceId extracts IDs from Drive, Forms, Sheets URLs and raw IDs', () => {
  assert.equal(
    extractGoogleResourceId(
      'https://drive.google.com/drive/folders/1xgaH6ayT-SaRA6Qm3mfUhSyKz-WbPgJn?usp=drive_link'
    ),
    '1xgaH6ayT-SaRA6Qm3mfUhSyKz-WbPgJn'
  );
  assert.equal(
    extractGoogleResourceId(
      'https://docs.google.com/forms/d/1FAIpQLSeExampleFormId123456/edit'
    ),
    '1FAIpQLSeExampleFormId123456'
  );
  assert.equal(
    extractGoogleResourceId(
      'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit#gid=0'
    ),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  );
  assert.equal(extractGoogleResourceId('   '), null);
  assert.equal(extractGoogleResourceId('abc'), null);
});

test('validateDocumentUpload validates PDF, DOCX, XLSX, PPTX and rejects unsupported or empty files', () => {
  assert.deepEqual(validateDocumentUpload('relatorio.pdf', 'application/pdf', 1024), {
    valid: true,
    mimeType: 'application/pdf',
    extension: 'pdf',
  });

  // Fallback by extension when browser supplies empty or generic MIME
  const docxRes = validateDocumentUpload('ata_cpa.docx', '', 2048);
  assert.equal(docxRes.valid, true);
  assert.equal(
    docxRes.mimeType,
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );

  const xlsxRes = validateDocumentUpload('notas.xlsx', 'application/octet-stream', 4096);
  assert.equal(xlsxRes.valid, true);
  assert.equal(
    xlsxRes.mimeType,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );

  const pptxRes = validateDocumentUpload('apresentacao.pptx', '', 8192);
  assert.equal(pptxRes.valid, true);
  assert.equal(
    pptxRes.mimeType,
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  );

  const invalidExt = validateDocumentUpload('script.sh', 'text/x-shellscript', 512);
  assert.equal(invalidExt.valid, false);
  assert.ok(invalidExt.error?.includes('Formato não suportado'));

  const emptyFile = validateDocumentUpload('vazio.pdf', 'application/pdf', 0);
  assert.equal(emptyFile.valid, false);

  const oversized = validateDocumentUpload('gigante.pdf', 'application/pdf', 60 * 1024 * 1024);
  assert.equal(oversized.valid, false);
});

test('classifyDriveFile identifies Google Workspace types and analyzable Office/PDF formats', () => {
  assert.equal(classifyDriveFile('application/vnd.google-apps.form').kind, 'form');
  assert.equal(classifyDriveFile('application/vnd.google-apps.form').analyzable, false);

  const sheet = classifyDriveFile('application/vnd.google-apps.spreadsheet');
  assert.equal(sheet.kind, 'sheet');
  assert.equal(sheet.analyzable, true);

  const pdf = classifyDriveFile('application/pdf');
  assert.equal(pdf.kind, 'pdf');
  assert.equal(pdf.analyzable, true);
});

test('computeSheetSummary calculates response counts, completion rate, and numeric average', () => {
  const summary = computeSheetSummary(
    ['Carimbo', 'Curso', 'Nota Infraestrutura', 'Comentário'],
    [
      ['2026-10-01', 'ADS', '4', 'Bom laboratório'],
      ['2026-10-02', 'ADS', '5', ''],
      ['2026-10-03', 'SI', '3', 'Melhorar Wi-Fi'],
    ]
  );

  assert.equal(summary.totalResponses, 3);
  assert.equal(summary.columnCount, 4);
  assert.equal(summary.numericAverage, 4);
  assert.equal(summary.numericColumnLabel, 'Nota Infraestrutura');
  assert.equal(summary.completionRatePercent, 92);

  const empty = computeSheetSummary(['A'], []);
  assert.equal(empty.totalResponses, 0);
  assert.equal(empty.numericAverage, null);
});

test('formatFileSize formats bytes cleanly', () => {
  assert.equal(formatFileSize(undefined), '—');
  assert.equal(formatFileSize(500), '500 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(5 * 1024 * 1024), '5.0 MB');
});

test('navigation exposes Página Inicial, Respostas Anteriores, and Analisar Arquivos without Drive/CPA tabs', () => {
  const tabs = getVisibleNavTabs().map((t) => t.id);
  assert.deepEqual(tabs, ['forms', 'history', 'analyzer']);

  assert.equal(sanitizeActiveTab('workspace'), 'forms');
  assert.equal(sanitizeActiveTab('about'), 'forms');
  assert.equal(sanitizeActiveTab('history'), 'history');
  assert.equal(sanitizeActiveTab('relatorios'), 'history');
  assert.equal(sanitizeActiveTab('analyzer'), 'analyzer');
});

test('HISTORICAL_REPORTS covers 2019-2025 and filters by year and search query', () => {
  assert.equal(HISTORICAL_REPORTS.length, 7);
  const years = HISTORICAL_REPORTS.map((r) => r.year);
  assert.deepEqual(years, [2025, 2024, 2023, 2022, 2021, 2020, 2019]);

  const only2023 = filterHistoricalReports(HISTORICAL_REPORTS, 2023, '');
  assert.equal(only2023.length, 1);
  assert.equal(only2023[0].format, 'PDF');

  const searchRemote = filterHistoricalReports(HISTORICAL_REPORTS, 'all', 'remoto');
  assert.equal(searchRemote.length, 1);
  assert.equal(searchRemote[0].year, 2020);

  const searchDocs = filterHistoricalReports(HISTORICAL_REPORTS, 'all', 'google docs');
  assert.equal(searchDocs.length, 2);
});

test('all 4 satisfaction forms expose official Google Forms responder URLs', () => {
  const forms = PORTAL_FOLDERS.filter((item) => item.category === 'form');
  assert.equal(forms.length, 4);
  const expectedUrls = new Set([
    'https://forms.gle/QvZfV85Dknr3FDpW9',
    'https://forms.gle/E9P5kw4bWVRLv7BLA',
    'https://forms.gle/tsbkh3mEhJJ1sT747',
    'https://forms.gle/SGhwS7EKofw78XRY6',
  ]);
  for (const form of forms) {
    assert.ok(
      form.formUrl && expectedUrls.has(form.formUrl),
      `Unexpected formUrl on ${form.id}: ${form.formUrl}`
    );
    assert.ok(form.imageSrc, `Missing imageSrc on ${form.id}`);
  }
});

test('buildFormRanking starts zeroed and sorts forms descending with local clicks', () => {
  const initial = buildFormRanking(PORTAL_FOLDERS);
  assert.equal(initial.entries.length, 4);
  assert.equal(initial.entries[0].rank, 1);
  assert.equal(initial.entries[0].totalResponses, 0);
  assert.equal(initial.entries[0].barPercent, 0);
  assert.equal(initial.grandTotal, 0);

  // Adding local clicks to Docentes puts it in 1st place
  const updated = buildFormRanking(PORTAL_FOLDERS, {
    'form-docente': 30,
    'form-discente': 12,
  });
  assert.equal(updated.entries[0].form.id, 'form-docente');
  assert.equal(updated.entries[0].totalResponses, 30);
  assert.equal(updated.entries[0].localClicks, 30);
  assert.equal(updated.entries[0].barPercent, 100);
  assert.equal(updated.entries[1].form.id, 'form-discente');
  assert.equal(updated.grandTotal, 42);
});

test('matchLiveFormsToPortal maps real Google Forms by responderUri, folder ID, and keywords', () => {
  const matched = matchLiveFormsToPortal(PORTAL_FOLDERS, [
    {
      formId: 'f1',
      title: 'Pesquisa Ex-Alunos 2026',
      parentFolderIds: [],
      responseCount: 112,
    },
    {
      formId: 'f2',
      title: 'Formulário Qualquer na Pasta Docente',
      parentFolderIds: ['1b8SUKb-cFBeualVOTMYn9Vdfw9sIVD_w'],
      responseCount: 89,
    },
    {
      formId: 'f3',
      title: 'Autoavaliação Discentes',
      responderUri:
        'https://docs.google.com/forms/d/e/1FAIpQLSfkBaWxWG-FVefVtrpmxIZTvjLbcv2vXWXLbs-AcVFQz7BEHQ/viewform?usp=sf_link',
      parentFolderIds: [],
      responseCount: 410,
    },
    {
      formId: 'f4',
      title: 'Avaliação Técnico-Administrativo',
      parentFolderIds: [],
      responseCount: 35,
    },
  ]);

  assert.deepEqual(matched, {
    'form-discente': 410,
    'form-docente': 89,
    'form-infraestrutura': 112,
    'form-tecnico': 35,
  });

  const liveRanking = buildFormRanking(PORTAL_FOLDERS, {}, undefined, matched);
  assert.equal(liveRanking.liveMatchedCount, 4);
  assert.equal(liveRanking.entries[0].form.id, 'form-discente');
  assert.equal(liveRanking.entries[0].totalResponses, 410);
  assert.equal(liveRanking.entries[0].isLive, true);
  assert.equal(liveRanking.entries[1].form.id, 'form-infraestrutura');
  assert.equal(liveRanking.grandTotal, 410 + 112 + 89 + 35);
});
