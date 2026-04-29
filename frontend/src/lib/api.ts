const BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export type ChatResponse = { answer: string; status?: string };
export type UploadResponse = { status: string; file_id: string; message: string };
export type StatusResponse = {
  status: 'processing' | 'completed' | 'not_found';
  file_id: string;
  user_id: string;
  chunk_count: number;
  message: string;
};

export type ApiError = {
  code: string;
  message: string;
  status: number;
  requestId?: string;
};

async function parseError(res: Response): Promise<ApiError> {
  try {
    const body = await res.json();
    if (typeof body === 'object' && body && 'message' in body) {
      return {
        code: body.code ?? 'UNKNOWN',
        message: body.message ?? body.detail ?? `Request failed (${res.status})`,
        status: res.status,
        requestId: body.requestId,
      };
    }
  } catch {
    /* ignore */
  }
  return { code: 'UNKNOWN', message: `Request failed (${res.status})`, status: res.status };
}

export async function postQuery(query: string, userId: string): Promise<ChatResponse> {
  const res = await fetch(`${BASE}/api/v1/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, userId }),
  });
  if (!res.ok) throw await parseError(res);
  return res.json();
}

export async function uploadDocument(file: File, userId: string): Promise<UploadResponse> {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('user_id', userId);
  const res = await fetch(`${BASE}/api/v1/upload`, { method: 'POST', body: fd });
  if (!res.ok) throw await parseError(res);
  return res.json();
}

export async function getStatus(fileId: string, userId: string): Promise<StatusResponse> {
  const res = await fetch(
    `${BASE}/api/v1/status/${encodeURIComponent(fileId)}?user_id=${encodeURIComponent(userId)}`,
  );
  if (!res.ok) throw await parseError(res);
  return res.json();
}
