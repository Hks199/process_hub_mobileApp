declare const process: { env: { EXPO_PUBLIC_API_URL?: string } };
declare const __DEV__: boolean;

export function normalizeApiUrl(value: string, development: boolean): string {
  let url: URL;
  try { url = new URL(value.trim()); } catch { throw new Error('Invalid API URL configuration.'); }
  if (!/^https?:\/\/[A-Za-z0-9.-]+(?::[0-9]{1,5})?(?:\/|$)/.test(value.trim()) || !['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password || url.search || url.hash || /[\s\\]/.test(value)) throw new Error('Invalid API URL configuration.');
  if (url.port && Number(url.port) > 65535) throw new Error('Invalid API URL configuration.');
  if (!development && url.protocol !== 'https:') throw new Error('The production API URL must use HTTPS.');
  let decodedPath: string;
  try { decodedPath = decodeURIComponent(url.pathname); } catch { throw new Error('Invalid API URL configuration.'); }
  if (decodedPath.split('/').some(segment => segment === '.' || segment === '..') || /%2f|%5c/i.test(url.pathname)) throw new Error('Invalid API URL configuration.');
  const path = url.pathname.replace(/\/+$/, '').replace(/\/api$/, '/api/v1');
  return url.origin + path;
}

const development = typeof __DEV__ === 'undefined' ? true : __DEV__;
export const API = normalizeApiUrl(process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5001/api/v1', development);

export class ApiError extends Error {
  constructor(message: string, public readonly status: number, public readonly requestId?: string, public readonly requestPath?: string, public readonly retryAfterSeconds?: number) {
    super(requestId ? `${message} (Request ID: ${requestId})` : message);
    this.name = 'ApiError';
  }
}

export class NetworkError extends Error {
  constructor(public readonly reason: 'timeout' | 'offline') {
    super(reason === 'timeout' ? 'The request timed out. Check the result before retrying an update.' : 'Unable to reach the server. Check your connection.');
    this.name = 'NetworkError';
  }
}

const fallback: Record<number, string> = {
  401: 'Session expired. Please sign in again.', 403: 'You do not have access to this action.',
  404: 'The requested item is no longer available.', 409: 'The request conflicts with the current data.',
  413: 'The uploaded file is too large.', 422: 'Check the information and try again.',
  429: 'Too many requests. Please wait and try again.', 503: 'The service is temporarily unavailable.',
};

function safeRequestId(value: unknown): string | undefined {
  return typeof value === 'string' && /^[A-Za-z0-9._:-]{1,80}$/.test(value) ? value : undefined;
}

export function apiRequestUrl(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) throw new Error('Invalid API request path.');
  const pathname = path.split('?')[0];
  let decoded = pathname;
  try { for (let i = 0; i < 2; i++) decoded = decodeURIComponent(decoded); } catch { throw new Error('Invalid API request path.'); }
  if (decoded.includes('\\') || decoded.split('/').some(segment => segment === '.' || segment === '..') || /%2f|%5c/i.test(pathname)) throw new Error('Invalid API request path.');
  const url = new URL(API + path);
  const base = new URL(API);
  const basePath = base.pathname.replace(/\/+$/, '');
  if (url.origin !== base.origin || !url.pathname.startsWith(`${basePath}/`) || url.hash) throw new Error('Invalid API request path.');
  return url.href;
}

export async function parseResponse<T = unknown>(response: Response, path?: string): Promise<T> {
  let text: string;
  try { text = response.status === 204 ? '' : await response.text(); }
  catch { throw new NetworkError('offline'); }
  let data: unknown = null;
  if (text) {
    try { data = JSON.parse(text); }
    catch { if (response.ok) throw new Error('The server returned an invalid response.'); }
  }
  if (!response.ok) {
    const record = data && typeof data === 'object' ? data as Record<string, unknown> : {};
    const rawRetry=response.headers.get('Retry-After');
    const retryAfterSeconds=response.status===429&&rawRetry&&/^\d+$/.test(rawRetry)?Math.min(3600,Math.max(1,Number(rawRetry))):undefined;
    const message=response.status===429?(retryAfterSeconds?`Too many requests. Please try again in ${retryAfterSeconds} seconds.`:fallback[429]):typeof record.error === 'string' && record.error.trim() ? record.error.replace(/[\x00-\x1f\x7f]/g, ' ').slice(0, 500) : fallback[response.status] || `Request failed (${response.status})`;
    const requestId = safeRequestId(response.headers.get('X-Request-Id')) || safeRequestId(record.requestId);
    throw new ApiError(message, response.status, requestId, path, retryAfterSeconds);
  }
  return data as T;
}

export async function sendRequest<T = unknown>(path: string, init: RequestInit, timeoutMs = 30000): Promise<T> {
  const url = apiRequestUrl(path);
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => { controller.abort(); reject(new NetworkError('timeout')); }, timeoutMs);
  });
  try {
    return await Promise.race([(async () => {
      let response: Response;
      try { response = await fetch(url, { ...init, signal: controller.signal, redirect: 'error' }); }
      catch { throw new NetworkError('offline'); }
      return parseResponse<T>(response, path);
    })(), timeout]);
  } finally { if (timer) clearTimeout(timer); }
}

export async function request<T = unknown>(path: string, method = 'GET', body?: unknown, token = '', extraHeaders: Record<string, string> = {}): Promise<T> {
  return sendRequest<T>(path, {
    method,
    headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extraHeaders },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

/** Send an already serialized command unchanged, including on retries. */
export async function requestSerialized<T = unknown>(path: string, body: string, token: string, key: string): Promise<T> {
  return sendRequest<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'Idempotency-Key': key },
    body,
  });
}
