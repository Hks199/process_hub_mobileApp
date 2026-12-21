import { sendRequest } from '../api';

/** Send file bytes to the configured backend with the registered content type. */
export async function requestBinary<T = unknown>(path: string, method: string, body: Blob, contentType: string, token: string, extraHeaders: Record<string, string> = {}): Promise<T> {
  return sendRequest<T>(path, { method, headers: { 'Content-Type': contentType, ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extraHeaders }, body }, path === '/users/bulk-create' ? 180000 : 300000);
}
