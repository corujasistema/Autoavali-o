import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';
const INLINE_DATA_BYTE_LIMIT = 15 * 1024 * 1024; // 15 MB

const ALLOWED_DOCUMENT_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Chave GEMINI_API_KEY não configurada no ambiente do servidor. Verifique o painel Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapExtensionForMime(mimeType: string): string {
  switch (mimeType) {
    case 'application/pdf':
      return '.pdf';
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return '.docx';
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      return '.xlsx';
    case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
      return '.pptx';
    default:
      return '.bin';
  }
}

async function buildFilePart(
  ai: GoogleGenAI,
  fileName: string,
  mimeType: string,
  base64Data: string
): Promise<{
  part: { inlineData?: { mimeType: string; data: string }; fileData?: { fileUri: string; mimeType: string } };
  cleanup?: () => Promise<void>;
}> {
  const buffer = Buffer.from(base64Data, 'base64');
  if (buffer.byteLength === 0) {
    throw new Error('O arquivo enviado está vazio.');
  }

  if (buffer.byteLength <= INLINE_DATA_BYTE_LIMIT) {
    return {
      part: {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
    };
  }

  // Use Gemini Files API for large documents (>15 MB)
  const tmpFile = path.join(
    os.tmpdir(),
    `faeterj-doc-${Date.now()}-${Math.random().toString(36).slice(2)}${mapExtensionForMime(mimeType)}`
  );
  await fs.writeFile(tmpFile, buffer);

  const uploaded = await ai.files.upload({
    file: tmpFile,
    config: {
      mimeType,
      displayName: fileName,
    },
  });

  if (!uploaded.uri) {
    await fs.unlink(tmpFile).catch(() => undefined);
    throw new Error('Falha ao enviar arquivo grande para a API de arquivos do Gemini.');
  }

  return {
    part: {
      fileData: {
        fileUri: uploaded.uri,
        mimeType: uploaded.mimeType ?? mimeType,
      },
    },
    cleanup: async () => {
      await fs.unlink(tmpFile).catch(() => undefined);
    },
  };
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 500, message: msg };
  }
  if (msg.includes('PERMISSION_DENIED') || msg.includes('403') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'Chave de API inválida ou sem permissão. Verifique a chave configurada no painel Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Limite de uso da API Gemini atingido temporariamente. Tente novamente em instantes.',
    };
  }
  return { status: 500, message: msg || 'Erro interno ao processar o documento.' };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '65mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/documents/analyze', async (req, res) => {
    const { fileName, mimeType, base64Data, customQuestion } = req.body ?? {};

    if (
      typeof fileName !== 'string' ||
      typeof mimeType !== 'string' ||
      typeof base64Data !== 'string' ||
      !fileName.trim() ||
      !base64Data.trim()
    ) {
      res.status(400).json({ error: 'Dados do arquivo incompletos para análise.' });
      return;
    }

    if (!ALLOWED_DOCUMENT_MIMES.has(mimeType)) {
      res.status(400).json({
        error:
          'Formato de documento não suportado. Envie arquivos PDF (.pdf), Word (.docx), Excel (.xlsx) ou PowerPoint (.pptx).',
      });
      return;
    }

    let cleanup: (() => Promise<void>) | undefined;

    try {
      const ai = getGeminiClient();
      const built = await buildFilePart(ai, fileName, mimeType, base64Data);
      cleanup = built.cleanup;

      const questionPrompt =
        typeof customQuestion === 'string' && customQuestion.trim()
          ? `Além da análise completa, responda diretamente à seguinte pergunta do usuário com base exclusivamente no documento: "${customQuestion.trim()}".`
          : 'No campo directAnswer, apresente uma síntese objetiva dos principais achados institucionais ou acadêmicos deste documento.';

      const promptText = [
        `Analise o arquivo "${fileName}" anexado com rigor técnico e clareza em Português (Brasil), adequado ao contexto acadêmico e da Comissão Própria de Avaliação (CPA) da FAETERJ-Rio.`,
        'Extraia exclusivamente informações presentes no arquivo, sem inventar números ou fatos.',
        questionPrompt,
      ].join('\n\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [built.part, { text: promptText }],
        },
        config: {
          systemInstruction:
            'Você é um analista institucional especializado em autoavaliação acadêmica (SINAES/CPA) e documentos educacionais. Responda estritamente com base no conteúdo do arquivo enviado, em Português do Brasil, de forma estruturada, objetiva e verificável.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Título identificado no documento ou nome descritivo curto.',
              },
              documentType: {
                type: Type.STRING,
                description: 'Classificação do documento (ex.: Relatório CPA, Planilha de Respostas, Edital, Apresentação).',
              },
              executiveSummary: {
                type: Type.STRING,
                description: 'Resumo executivo claro de 2 a 4 frases baseado exclusivamente no arquivo.',
              },
              keyPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Lista de 4 a 7 pontos-chave extraídos do conteúdo.',
              },
              structuredData: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.STRING },
                    category: { type: Type.STRING },
                  },
                },
                description: 'Métricas, datas, categorias, médias ou dados estruturados encontrados no arquivo.',
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Encaminhamentos, pendências ou recomendações identificados no documento.',
              },
              directAnswer: {
                type: Type.STRING,
                description: 'Resposta fundamentada à pergunta do usuário ou síntese dos achados principais.',
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'O modelo não retornou conteúdo para este arquivo.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ analysis: parsed });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    } finally {
      if (cleanup) {
        await cleanup();
      }
    }
  });

  app.post('/api/documents/ask', async (req, res) => {
    const { fileName, mimeType, base64Data, question } = req.body ?? {};

    if (
      typeof fileName !== 'string' ||
      typeof mimeType !== 'string' ||
      typeof base64Data !== 'string' ||
      typeof question !== 'string' ||
      !question.trim()
    ) {
      res.status(400).json({ error: 'Informe o arquivo e uma pergunta válida.' });
      return;
    }

    if (!ALLOWED_DOCUMENT_MIMES.has(mimeType)) {
      res.status(400).json({ error: 'Tipo de arquivo não suportado.' });
      return;
    }

    let cleanup: (() => Promise<void>) | undefined;

    try {
      const ai = getGeminiClient();
      const built = await buildFilePart(ai, fileName, mimeType, base64Data);
      cleanup = built.cleanup;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            built.part,
            {
              text: `Com base exclusivamente no documento "${fileName}", responda em Português (Brasil) à pergunta a seguir. Caso a informação não conste no documento, informe explicitamente que ela não foi encontrada no arquivo.\n\nPergunta: ${question.trim()}`,
            },
          ],
        },
        config: {
          systemInstruction:
            'Responda de forma clara, objetiva e fundamentada unicamente no documento anexado. Cite seções, planilhas, slides ou números presentes no arquivo quando disponíveis.',
        },
      });

      res.json({ answer: (response.text ?? '').trim() });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    } finally {
      if (cleanup) {
        await cleanup();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FAETERJ-Rio Portal server running at http://localhost:${PORT}`);
  });
}

createApp();
