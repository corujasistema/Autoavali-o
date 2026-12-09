import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ADMIN_PASSWORD,
  OFFICIAL_PROFESSORS,
  isPiiHeader,
  mapResponseToScore,
  matchOfficialProfessor,
  normalizeGoogleSheetsCsvUrl,
  parseAndAnalyzeCsv,
  sanitizeReferenceYearLabel,
} from './adminAnalytics';

const ASSETS_DIR = path.resolve(process.cwd(), 'public/assets/aistudio');

test('ADMIN_PASSWORD is defined and Google Sheets URLs normalize to gviz CSV', () => {
  assert.equal(ADMIN_PASSWORD, 'admin2026');
  assert.equal(
    normalizeGoogleSheetsCsvUrl(
      'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUv/edit#gid=12345'
    ),
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUv/gviz/tq?tqx=out:csv&gid=12345'
  );
  assert.equal(
    normalizeGoogleSheetsCsvUrl(
      'https://script.google.com/macros/s/AKfycbExample123/exec?form=discentes&token=abc'
    ),
    'https://script.google.com/macros/s/AKfycbExample123/exec?form=discentes&token=abc'
  );
  assert.equal(
    sanitizeReferenceYearLabel('AI_DISCENTES_2025 (respostas)'),
    'AI_DISCENTES_2026 (respostas)'
  );
});

test('mapResponseToScore handles numeric 1-5, conceptual Portuguese labels, and N/A exclusions', () => {
  assert.equal(mapResponseToScore('5'), 5);
  assert.equal(mapResponseToScore('1'), 1);
  assert.equal(mapResponseToScore('Ótimo'), 5);
  assert.equal(mapResponseToScore('Excelente'), 5);
  assert.equal(mapResponseToScore('Concordo totalmente'), 5);
  assert.equal(mapResponseToScore('Bom'), 4);
  assert.equal(mapResponseToScore('Frequentemente'), 4);
  assert.equal(mapResponseToScore('Regular'), 3);
  assert.equal(mapResponseToScore('Às vezes'), 3);
  assert.equal(mapResponseToScore('Ruim'), 2);
  assert.equal(mapResponseToScore('Raramente'), 2);
  assert.equal(mapResponseToScore('Péssimo'), 1);
  assert.equal(mapResponseToScore('Discordo totalmente'), 1);
  assert.equal(mapResponseToScore('Não se aplica'), null);
  assert.equal(mapResponseToScore('Não cursei'), null);
  assert.equal(mapResponseToScore(''), null);
});

test('matchOfficialProfessor strips 3-criteria preamble from Alexandre Louzada header', () => {
  const dirtyHeader = `1. Apresentou, discutiu e implementou o Plano de ensino da Disciplina.\n2. Realizou avaliações compatíveis.\n3. Cumpriu o programa.\n\n Alexandre Louzada`;
  assert.equal(matchOfficialProfessor(dirtyHeader), 'Alexandre Louzada');
  assert.equal(matchOfficialProfessor('\n Claudia Ferlin'), 'Claudia Ferlin');
  assert.equal(matchOfficialProfessor('Turno:'), null);
});

test('isPiiHeader detects email, Nome:, Telefone: while keeping non-PII workplace/recovery columns', () => {
  assert.equal(isPiiHeader('Endereço de e-mail'), true);
  assert.equal(isPiiHeader('Nome:'), true);
  assert.equal(isPiiHeader('Telefone:'), true);
  assert.equal(isPiiHeader('Nome do local de trabalho:'), false);
  assert.equal(isPiiHeader('Recuperação de senha de e-mail do aluno.'), false);
});

test('parseAndAnalyzeCsv parses real attached Discentes CSV with 17 professors, Eixos, multi-select, and comments', () => {
  const csv = fs.readFileSync(
    path.join(ASSETS_DIR, '_AI_DISCENTES_2025__respostas__6913fc43'),
    'utf-8'
  );
  const result = parseAndAnalyzeCsv(csv, 'discentes', 'Discentes');

  // Row 1 is timestamp-only blank submission -> ignored
  assert.equal(result.totalRawRows, 3);
  assert.equal(result.totalResponses, 2);
  assert.equal(result.blankRowsIgnored, 1);

  // All 17 professors detected and cleaned
  assert.equal(result.professorRanking.length, OFFICIAL_PROFESSORS.length);
  const alex = result.professorRanking.find((p) => p.name === 'Alexandre Louzada');
  assert.ok(alex, 'Alexandre Louzada must appear with cleaned name');
  assert.equal(alex.totalEvaluations, 1);
  assert.equal(alex.averageScore, 5);

  const claudia = result.professorRanking.find((p) => p.name === 'Claudia Ferlin');
  assert.ok(claudia);
  assert.equal(claudia.totalEvaluations, 2);
  assert.equal(claudia.averageScore, 4.5);

  // Ranked descending by averageScore
  assert.ok(
    (result.professorRanking[0].averageScore ?? 0) >=
      (result.professorRanking[1].averageScore ?? 0)
  );

  // Eixos sections present
  const sectionNames = result.sections.map((s) => s.name);
  assert.ok(sectionNames.includes('Perfil'));
  assert.ok(sectionNames.includes('Autoavaliação'));
  assert.ok(sectionNames.some((n) => n.startsWith('Eixo 1')));
  assert.ok(sectionNames.some((n) => n.startsWith('Eixo 3')));
  assert.ok(sectionNames.some((n) => n.startsWith('Eixo 5')));

  // Multi-select splitting on competências
  const allQs = result.sections.flatMap((s) => s.questions);
  const compQ = allQs.find((q) => q.isMultiSelect && q.label.includes('competências'));
  assert.ok(compQ, 'Multi-select competências question detected');
  const teamWork = compQ.options.find((o) => o.label === 'Trabalho em equipe');
  assert.equal(teamWork?.count, 2);
  assert.equal(teamWork?.percent, 100);

  // Open comments extracted
  assert.equal(result.openComments.length, 2);
});

test('parseAndAnalyzeCsv parses real attached Docentes CSV (6 responses)', () => {
  const csv = fs.readFileSync(
    path.join(ASSETS_DIR, '_Al_Docentes_2025__respostas__6b082673'),
    'utf-8'
  );
  const result = parseAndAnalyzeCsv(csv, 'docentes', 'Docentes');
  assert.equal(result.totalResponses, 6);
  assert.ok(result.overallSatisfactionAverage !== null && result.overallSatisfactionAverage > 4);
  assert.equal(result.openComments.length, 2);
});

test('parseAndAnalyzeCsv detects LGPD PII columns in Técnico Administrativo and Egressos CSVs', () => {
  const tecCsv = fs.readFileSync(
    path.join(ASSETS_DIR, 'Al_T_cnico_Administrativo_2025__respostas__ef01b8fd'),
    'utf-8'
  );
  const tec = parseAndAnalyzeCsv(tecCsv, 'tecnico', 'Técnico Administrativo');
  assert.ok(tec.piiColumns.includes('Endereço de e-mail'));
  assert.equal(tec.totalResponses, 0);

  const egCsv = fs.readFileSync(
    path.join(ASSETS_DIR, 'AI_DISCENTES_EGRESSOS_2025__respostas__b3304f50'),
    'utf-8'
  );
  const eg = parseAndAnalyzeCsv(egCsv, 'egressos', 'Discentes Egressos');
  assert.ok(eg.piiColumns.includes('Endereço de e-mail'));
  assert.ok(eg.piiColumns.includes('Nome:'));
  assert.ok(eg.piiColumns.includes('Telefone:'));
  assert.ok(eg.egressosHighlights.length >= 6);
});
