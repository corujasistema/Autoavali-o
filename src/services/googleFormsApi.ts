export interface LiveGoogleFormRecord {
  formId: string;
  title: string;
  description?: string;
  responderUri?: string;
  webViewLink?: string;
  modifiedTime?: string;
  parentFolderIds: string[];
  questionCount: number;
  responseCount: number | null;
  lastSubmittedTime?: string;
  responseError?: string;
}

interface DriveFileListResponse {
  files?: Array<{
    id?: string;
    name?: string;
    modifiedTime?: string;
    webViewLink?: string;
    parents?: string[];
  }>;
  error?: {
    code?: number;
    message?: string;
  };
}

interface GoogleFormBodyResponse {
  formId?: string;
  info?: {
    title?: string;
    documentTitle?: string;
    description?: string;
  };
  responderUri?: string;
  items?: Array<{
    questionItem?: unknown;
    questionGroupItem?: unknown;
  }>;
  error?: {
    code?: number;
    message?: string;
  };
}

interface GoogleFormResponsesPage {
  responses?: Array<{
    responseId?: string;
    lastSubmittedTime?: string;
    createTime?: string;
  }>;
  nextPageToken?: string;
  error?: {
    code?: number;
    message?: string;
  };
}

const MAX_RESPONSE_PAGES = 15;
const MAX_FORMS_TO_SYNC = 20;

async function fetchFormDetailsAndCount(
  accessToken: string,
  formId: string,
  fallbackMeta?: {
    name?: string;
    modifiedTime?: string;
    webViewLink?: string;
    parents?: string[];
  }
): Promise<LiveGoogleFormRecord> {
  const safeFormId = encodeURIComponent(formId.trim());
  const headers = { Authorization: `Bearer ${accessToken}` };

  // Fetch form structure/metadata
  let title = fallbackMeta?.name?.trim() || 'Formulário sem título';
  let description: string | undefined;
  let responderUri: string | undefined;
  let questionCount = 0;

  try {
    const bodyRes = await fetch(
      `https://forms.googleapis.com/v1/forms/${safeFormId}`,
      { headers }
    );
    if (bodyRes.ok) {
      const body = (await bodyRes.json()) as GoogleFormBodyResponse;
      title =
        body.info?.title?.trim() ||
        body.info?.documentTitle?.trim() ||
        title;
      description = body.info?.description?.trim() || undefined;
      responderUri = body.responderUri || undefined;
      questionCount = (body.items ?? []).filter(
        (item) => Boolean(item.questionItem || item.questionGroupItem)
      ).length;
    }
  } catch {
    // Keep Drive metadata fallback
  }

  // Paginate responses to compute real response count
  let responseCount: number | null = 0;
  let lastSubmittedTime: string | undefined;
  let responseError: string | undefined;
  let pageToken: string | undefined;
  let page = 0;

  try {
    while (page < MAX_RESPONSE_PAGES) {
      const params = new URLSearchParams({ pageSize: '500' });
      if (pageToken) {
        params.set('pageToken', pageToken);
      }

      const respRes = await fetch(
        `https://forms.googleapis.com/v1/forms/${safeFormId}/responses?${params.toString()}`,
        { headers }
      );

      if (!respRes.ok) {
        const errData = (await respRes.json().catch(() => null)) as
          | GoogleFormResponsesPage
          | null;
        if (respRes.status === 401) {
          throw new Error('AUTH_EXPIRED');
        }
        responseCount = null;
        responseError =
          errData?.error?.message ||
          (respRes.status === 403
            ? 'Sem permissão para ler respostas deste formulário.'
            : `Erro ${respRes.status} ao consultar respostas.`);
        break;
      }

      const pageData = (await respRes.json()) as GoogleFormResponsesPage;
      const items = pageData.responses ?? [];
      responseCount = (responseCount ?? 0) + items.length;

      for (const r of items) {
        const ts = r.lastSubmittedTime || r.createTime;
        if (ts && (!lastSubmittedTime || ts > lastSubmittedTime)) {
          lastSubmittedTime = ts;
        }
      }

      if (!pageData.nextPageToken) {
        break;
      }
      pageToken = pageData.nextPageToken;
      page += 1;
    }
  } catch (err) {
    if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
      throw err;
    }
    responseCount = null;
    responseError = 'Não foi possível ler as respostas deste formulário.';
  }

  return {
    formId: formId.trim(),
    title,
    description,
    responderUri,
    webViewLink:
      fallbackMeta?.webViewLink ||
      `https://docs.google.com/forms/d/${safeFormId}/edit`,
    modifiedTime: fallbackMeta?.modifiedTime,
    parentFolderIds: fallbackMeta?.parents ?? [],
    questionCount,
    responseCount,
    lastSubmittedTime,
    responseError,
  };
}

export async function listAndSyncUserGoogleForms(
  accessToken: string,
  priorityFolderIds: string[] = []
): Promise<LiveGoogleFormRecord[]> {
  const headers = { Authorization: `Bearer ${accessToken}` };

  const params = new URLSearchParams({
    q: "mimeType='application/vnd.google-apps.form' and trashed=false",
    fields: 'files(id,name,modifiedTime,webViewLink,parents)',
    orderBy: 'modifiedTime desc',
    pageSize: String(MAX_FORMS_TO_SYNC),
    includeItemsFromAllDrives: 'true',
    supportsAllDrives: 'true',
  });

  const listRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    { headers }
  );

  if (listRes.status === 401) {
    throw new Error('AUTH_EXPIRED');
  }

  if (!listRes.ok) {
    const errPayload = (await listRes.json().catch(() => null)) as
      | DriveFileListResponse
      | null;
    throw new Error(
      errPayload?.error?.message ||
        `Erro ao listar seus formulários (${listRes.status}).`
    );
  }

  const data = (await listRes.json()) as DriveFileListResponse;
  const files = (data.files ?? []).filter(
    (file): file is Required<Pick<typeof file, 'id'>> & typeof file =>
      Boolean(file.id)
  );

  // Prioritize forms that live inside any of the configured FAETERJ-Rio folders
  const prioritySet = new Set(priorityFolderIds);
  const sortedFiles = [...files].sort((a, b) => {
    const aPriority = (a.parents ?? []).some((p) => prioritySet.has(p)) ? 1 : 0;
    const bPriority = (b.parents ?? []).some((p) => prioritySet.has(p)) ? 1 : 0;
    if (bPriority !== aPriority) return bPriority - aPriority;
    return (b.modifiedTime ?? '').localeCompare(a.modifiedTime ?? '');
  });

  const results = await Promise.all(
    sortedFiles.map((file) =>
      fetchFormDetailsAndCount(accessToken, file.id, {
        name: file.name,
        modifiedTime: file.modifiedTime,
        webViewLink: file.webViewLink,
        parents: file.parents,
      })
    )
  );

  return results;
}

export async function fetchSingleGoogleFormById(
  accessToken: string,
  formId: string
): Promise<LiveGoogleFormRecord> {
  return fetchFormDetailsAndCount(accessToken, formId);
}
