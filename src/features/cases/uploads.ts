export type UploadKind = 'INSTALLATION_PHOTO' | 'DCR_CERTIFICATE';
export type CleanUpload = { uploadId: string; key: string; kind: string; category?: string };

export function validateUpload(kind: UploadKind, contentType: string, size: number): void {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', ...(kind === 'DCR_CERTIFICATE' ? ['application/pdf'] : [])];
  if (!allowed.includes(contentType)) throw new Error(kind === 'DCR_CERTIFICATE' ? 'Choose a JPEG, PNG, WebP or PDF file with a supported content type.' : 'Choose a JPEG, PNG or WebP photo with a supported content type.');
  if (!Number.isSafeInteger(size) || size < 1 || size > 10 * 1024 * 1024) throw new Error('Choose a non-empty file no larger than 10 MB.');
}

/** Restrict cleanup to one direct child of an Expo picker cache directory. */
export function isPickerCacheFile(uri: string, cacheUri: string, folder: 'DocumentPicker' | 'ImagePicker'): boolean {
  try {
    const cache = new URL(cacheUri);
    const file = new URL(uri);
    if (cache.protocol !== 'file:' || file.protocol !== 'file:' || file.host !== cache.host || file.search || file.hash) return false;
    const prefix = `${decodeURIComponent(cache.pathname).replace(/\/+$/, '')}/${folder}/`;
    const path = decodeURIComponent(file.pathname);
    const name = path.slice(prefix.length);
    return path.startsWith(prefix) && !!name && name !== '.' && name !== '..' && !/[\\/\0]/.test(name);
  } catch { return false; }
}

export function confirmedUpload(uploads: CleanUpload[], expected: CleanUpload): boolean {
  return uploads.some(item => item.uploadId === expected.uploadId && item.key === expected.key && item.kind === expected.kind);
}
