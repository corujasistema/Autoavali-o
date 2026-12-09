import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import {
  REPORT_INSTITUTIONAL_TITLE,
  type AnalyzedFormDataset,
} from './adminAnalytics';

const NAVY = '00236F';
const CIVIC_BLUE = '215ABA';
const LIGHT_BG = 'EFF4FF';
const BORDER_COLOR = 'C5C5D3';
const TEXT_DARK = '0B1C30';
const TEXT_MUTED = '444651';

function cellBorders() {
  return {
    top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
  };
}

function headerCell(text: string, widthPct?: number, align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT): TableCell {
  return new TableCell({
    width: widthPct ? { size: widthPct, type: WidthType.PERCENTAGE } : undefined,
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: NAVY },
    borders: cellBorders(),
    margins: { top: 100, bottom: 100, left: 120, right: 120 },
    children: [
      new Paragraph({
        alignment: align,
        children: [
          new TextRun({
            text,
            bold: true,
            color: 'FFFFFF',
            size: 19,
            font: 'Calibri',
          }),
        ],
      }),
    ],
  });
}

function bodyCell(
  text: string,
  options?: {
    bold?: boolean;
    fill?: string;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    widthPct?: number;
    color?: string;
  }
): TableCell {
  return new TableCell({
    width: options?.widthPct
      ? { size: options.widthPct, type: WidthType.PERCENTAGE }
      : undefined,
    shading: options?.fill
      ? { type: ShadingType.CLEAR, color: 'auto', fill: options.fill }
      : undefined,
    borders: cellBorders(),
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [
      new Paragraph({
        alignment: options?.align ?? AlignmentType.LEFT,
        children: [
          new TextRun({
            text,
            bold: options?.bold ?? false,
            color: options?.color ?? TEXT_DARK,
            size: 19,
            font: 'Calibri',
          }),
        ],
      }),
    ],
  });
}

function sectionHeading(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 340, after: 140 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 8, color: CIVIC_BLUE },
    },
    children: [
      new TextRun({
        text: title,
        bold: true,
        color: NAVY,
        size: 28,
        font: 'Calibri',
      }),
    ],
  });
}

/**
 * Gera e dispara o download de um arquivo Word (.docx) institucional completo e anonimizado (LGPD).
 */
export async function exportFormReportToDocx(
  dataset: AnalyzedFormDataset
): Promise<void> {
  const generatedAt = new Date().toLocaleString('pt-BR', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  const children: Array<Paragraph | Table> = [
    // Institutional Banner Title
    new Paragraph({
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: 'FAETEC · FAETERJ-Rio · Comissão Própria de Avaliação (CPA)',
          bold: true,
          color: CIVIC_BLUE,
          size: 20,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: `Relatório de ${REPORT_INSTITUTIONAL_TITLE} — ${dataset.formLabel}`,
          bold: true,
          color: NAVY,
          size: 36,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 200 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 12, color: NAVY },
      },
      children: [
        new TextRun({
          text: `Gerado em: ${generatedAt}  |  Ano de referência: 2026  |  Dados pessoais (nome, e-mail e telefone) ocultados em conformidade com a LGPD.`,
          color: TEXT_MUTED,
          size: 18,
          italics: true,
          font: 'Calibri',
        }),
      ],
    }),

    // Executive Summary
    sectionHeading('1. Resumo Executivo'),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            headerCell('Indicador', 55),
            headerCell('Resultado', 45, AlignmentType.RIGHT),
          ],
        }),
        new TableRow({
          children: [
            bodyCell('Segmento avaliado', { fill: LIGHT_BG }),
            bodyCell(dataset.formLabel, {
              bold: true,
              fill: LIGHT_BG,
              align: AlignmentType.RIGHT,
            }),
          ],
        }),
        new TableRow({
          children: [
            bodyCell('Total de respondentes válidos'),
            bodyCell(dataset.totalResponses.toLocaleString('pt-BR'), {
              bold: true,
              align: AlignmentType.RIGHT,
            }),
          ],
        }),
        new TableRow({
          children: [
            bodyCell('Última resposta registrada', { fill: LIGHT_BG }),
            bodyCell(dataset.lastResponseDate ?? 'Sem respostas registradas', {
              fill: LIGHT_BG,
              align: AlignmentType.RIGHT,
            }),
          ],
        }),
        new TableRow({
          children: [
            bodyCell('Média geral de satisfação (escala 1 a 5)'),
            bodyCell(
              dataset.overallSatisfactionAverage !== null
                ? `${dataset.overallSatisfactionAverage.toFixed(2).replace('.', ',')} / 5,00 (${dataset.overallSatisfactionPercent}%)`
                : 'Não aplicável / sem respostas',
              { bold: true, align: AlignmentType.RIGHT }
            ),
          ],
        }),
        new TableRow({
          children: [
            bodyCell('Comentários abertos coletados', { fill: LIGHT_BG }),
            bodyCell(dataset.openComments.length.toLocaleString('pt-BR'), {
              fill: LIGHT_BG,
              align: AlignmentType.RIGHT,
            }),
          ],
        }),
      ],
    }),
  ];

  if (dataset.piiColumns.length > 0) {
    children.push(
      new Paragraph({
        spacing: { before: 120, after: 120 },
        children: [
          new TextRun({
            text: `Nota de privacidade (LGPD): As colunas identificáveis (${dataset.piiColumns.join(', ')}) foram automaticamente removidas deste relatório.`,
            italics: true,
            color: TEXT_MUTED,
            size: 18,
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  let sectionCounter = 2;

  // Discentes: Professor Ranking table
  if (dataset.formKey === 'discentes' && dataset.professorRanking.length > 0) {
    children.push(
      sectionHeading(`${sectionCounter}. Ranking de Avaliação Docente (2026)`)
    );
    sectionCounter += 1;

    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: 'Critérios avaliados: (1) Apresentação, discussão e implementação do Plano de Ensino; (2) Avaliações compatíveis com o conteúdo trabalhado; (3) Cumprimento do programa da disciplina. Respostas "Não se aplica", "Não cursei" e células vazias são desconsideradas no cálculo da média.',
            color: TEXT_MUTED,
            size: 18,
            font: 'Calibri',
          }),
        ],
      })
    );

    const profRows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        children: [
          headerCell('#', 6, AlignmentType.CENTER),
          headerCell('Professor(a)', 34),
          headerCell('Avaliações', 11, AlignmentType.CENTER),
          headerCell('Média', 10, AlignmentType.CENTER),
          headerCell('5', 8, AlignmentType.CENTER),
          headerCell('4', 8, AlignmentType.CENTER),
          headerCell('3', 8, AlignmentType.CENTER),
          headerCell('2', 8, AlignmentType.CENTER),
          headerCell('1', 7, AlignmentType.CENTER),
        ],
      }),
      ...dataset.professorRanking.map((prof, idx) => {
        const fill = idx % 2 === 0 ? LIGHT_BG : undefined;
        const getCount = (s: 1 | 2 | 3 | 4 | 5) =>
          String(prof.distribution.find((d) => d.score === s)?.count ?? 0);
        return new TableRow({
          children: [
            bodyCell(`${prof.rank}º`, {
              bold: prof.rank <= 3,
              fill,
              align: AlignmentType.CENTER,
            }),
            bodyCell(prof.name, { bold: prof.rank <= 3, fill }),
            bodyCell(String(prof.totalEvaluations), {
              fill,
              align: AlignmentType.CENTER,
            }),
            bodyCell(
              prof.averageScore !== null
                ? prof.averageScore.toFixed(2).replace('.', ',')
                : '—',
              {
                bold: true,
                fill,
                align: AlignmentType.CENTER,
                color: NAVY,
              }
            ),
            bodyCell(getCount(5), { fill, align: AlignmentType.CENTER }),
            bodyCell(getCount(4), { fill, align: AlignmentType.CENTER }),
            bodyCell(getCount(3), { fill, align: AlignmentType.CENTER }),
            bodyCell(getCount(2), { fill, align: AlignmentType.CENTER }),
            bodyCell(getCount(1), { fill, align: AlignmentType.CENTER }),
          ],
        });
      }),
    ];

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: profRows,
      })
    );
  }

  // Egressos highlights summary
  if (dataset.formKey === 'egressos' && dataset.egressosHighlights.length > 0) {
    children.push(
      sectionHeading(
        `${sectionCounter}. Indicadores-Chave de Discentes Egressos`
      )
    );
    sectionCounter += 1;

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            tableHeader: true,
            children: [
              headerCell('Indicador', 34),
              headerCell('Resposta Predominante', 40),
              headerCell('Percentual', 13, AlignmentType.RIGHT),
              headerCell('Respostas', 13, AlignmentType.RIGHT),
            ],
          }),
          ...dataset.egressosHighlights.map((h, idx) => {
            const fill = idx % 2 === 0 ? LIGHT_BG : undefined;
            return new TableRow({
              children: [
                bodyCell(h.title, { bold: true, fill }),
                bodyCell(h.topLabel, { fill }),
                bodyCell(
                  h.validResponses > 0 ? `${h.topPercent}%` : '—',
                  { fill, align: AlignmentType.RIGHT }
                ),
                bodyCell(String(h.validResponses), {
                  fill,
                  align: AlignmentType.RIGHT,
                }),
              ],
            });
          }),
        ],
      })
    );
  }

  // Detailed Statistics per Section / Eixo
  for (const section of dataset.sections) {
    children.push(sectionHeading(`${sectionCounter}. ${section.name}`));
    sectionCounter += 1;

    for (const q of section.questions) {
      const metaParts = [`${q.validResponses} resposta(s)`];
      if (q.averageScore !== null) {
        metaParts.push(
          `Média: ${q.averageScore.toFixed(2).replace('.', ',')}/5,00`
        );
      }
      if (q.isMultiSelect) {
        metaParts.push('Múltipla escolha');
      }

      children.push(
        new Paragraph({
          spacing: { before: 180, after: 40 },
          children: [
            new TextRun({
              text: q.label,
              bold: true,
              color: TEXT_DARK,
              size: 21,
              font: 'Calibri',
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: metaParts.join('  ·  '),
              color: CIVIC_BLUE,
              size: 17,
              font: 'Calibri',
            }),
          ],
        })
      );

      if (q.options.length === 0) {
        children.push(
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: 'Sem respostas registradas para esta pergunta até o momento.',
                italics: true,
                color: TEXT_MUTED,
                size: 18,
                font: 'Calibri',
              }),
            ],
          })
        );
      } else {
        children.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                tableHeader: true,
                children: [
                  headerCell('Opção Respondida', 68),
                  headerCell('Quantidade', 16, AlignmentType.RIGHT),
                  headerCell('Percentual (%)', 16, AlignmentType.RIGHT),
                ],
              }),
              ...q.options.map((opt, idx) => {
                const fill = idx % 2 === 0 ? LIGHT_BG : undefined;
                return new TableRow({
                  children: [
                    bodyCell(opt.label, { fill }),
                    bodyCell(opt.count.toLocaleString('pt-BR'), {
                      fill,
                      align: AlignmentType.RIGHT,
                    }),
                    bodyCell(`${opt.percent}%`, {
                      bold: true,
                      fill,
                      align: AlignmentType.RIGHT,
                    }),
                  ],
                });
              }),
            ],
          })
        );
      }
    }
  }

  // Final Section: Open Comments (anonymized)
  children.push(
    sectionHeading(
      `${sectionCounter}. Comentários, Críticas, Sugestões e Elogios (Anonimizados)`
    )
  );

  if (dataset.openComments.length === 0) {
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: 'Nenhum comentário textual foi registrado até o momento.',
            italics: true,
            color: TEXT_MUTED,
            size: 19,
            font: 'Calibri',
          }),
        ],
      })
    );
  } else {
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            tableHeader: true,
            children: [
              headerCell('Pergunta', 32),
              headerCell('Comentário (sem identificação)', 52),
              headerCell('Data', 16, AlignmentType.CENTER),
            ],
          }),
          ...dataset.openComments.map((comment, idx) => {
            const fill = idx % 2 === 0 ? LIGHT_BG : undefined;
            return new TableRow({
              children: [
                bodyCell(comment.questionLabel, { fill, bold: true }),
                bodyCell(comment.text, { fill }),
                bodyCell(comment.timestamp.split(' ')[0] || '—', {
                  fill,
                  align: AlignmentType.CENTER,
                }),
              ],
            });
          }),
        ],
      })
    );
  }

  const doc = new Document({
    title: `Relatório de ${REPORT_INSTITUTIONAL_TITLE} — ${dataset.formLabel}`,
    creator: 'CPA FAETERJ-Rio',
    description: `Relatório estatístico anonimizado da Autoavaliação Institucional FAETERJ-Rio 2026 (${dataset.formLabel}).`,
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 900,
              bottom: 900,
              left: 900,
              right: 900,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeSlug = dataset.formKey.toLowerCase();
  const fileName = `Relatorio_Autoavaliacao_FAETERJ_Rio_2026_${safeSlug}.docx`;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
