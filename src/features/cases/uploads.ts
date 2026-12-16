export type UploadKind = 'INSTALLATION_PHOTO' | 'DCR_CERTIFICATE' | 'VENDOR_INVOICE' | 'METER_PAYMENT_RECEIPT' | 'LOGIN_CERTIFICATE' | 'NAME_CHANGE_PROOF' | 'NAME_REQUESTED_DOCUMENT' | 'DISBURSEMENT_PROOF' | 'PANEL_SERIAL_PROOF' | 'INVERTER_SERIAL_PROOF' | 'UNLOADED_MATERIAL_PHOTO' | 'UNLOADED_SITE_PHOTO' | 'UNLOADING_VIDEO';

/** Some file pickers omit a MIME type; the server still checks the file signature. */
export function uploadContentType(contentType:string, name:string):string {
  const type=contentType.trim().toLowerCase();
  if(type && type!=='application/octet-stream') return type;
  const extension=name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
  return ({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf',mp4:'video/mp4',mov:'video/quicktime'} as Record<string,string>)[extension||'']||type;
}

export type CleanUpload = { uploadId: string; key: string; kind: string; category?: string };

export function validateUpload(kind: UploadKind, contentType: string, size: number): void {
  const allowed = kind === 'UNLOADING_VIDEO' ? ['video/mp4','video/quicktime'] : ['image/jpeg', 'image/png', 'image/webp', ...(!['INSTALLATION_PHOTO','UNLOADED_MATERIAL_PHOTO','UNLOADED_SITE_PHOTO'].includes(kind) ? ['application/pdf'] : [])];
  if (!allowed.includes(contentType)) throw new Error(kind === 'UNLOADING_VIDEO' ? 'Choose an MP4 or MOV video.' : ['INSTALLATION_PHOTO','UNLOADED_MATERIAL_PHOTO','UNLOADED_SITE_PHOTO'].includes(kind) ? 'Choose a JPEG, PNG or WebP photo.' : 'Choose a JPEG, PNG, WebP or PDF file with a supported content type.');
  if (!Number.isSafeInteger(size) || size < 1 || size > (kind === 'UNLOADING_VIDEO' ? 50 : 10) * 1024 * 1024) throw new Error(kind === 'UNLOADING_VIDEO' ? 'Choose a non-empty video no larger than 50 MB.' : 'Choose a non-empty file no larger than 10 MB.');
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

export function uploadForStage(kind:string, stage:string):boolean {
  return stage === 'MATERIAL_UNLOADED' ? ['UNLOADED_MATERIAL_PHOTO','UNLOADED_SITE_PHOTO','UNLOADING_VIDEO'].includes(kind) : stage === 'MATERIAL_DISPATCHED' ? ['PANEL_SERIAL_PROOF','INVERTER_SERIAL_PROOF'].includes(kind) : stage === 'DISBURSEMENT_SUBMITTED' ? kind === 'DISBURSEMENT_PROOF' : stage === 'NAME_MODIFICATION_DONE' ? kind === 'NAME_CHANGE_PROOF' : ['NAME_DOCUMENT_PROVIDED','CORRECTION_DOCUMENT_PROVIDED'].includes(stage) ? kind === 'NAME_REQUESTED_DOCUMENT' : stage === 'LOGIN_DONE' ? kind === 'LOGIN_CERTIFICATE' : stage === 'INSTALLATION_DONE' ? kind === 'INSTALLATION_PHOTO' : stage === 'DCR_DONE' && ['DCR_CERTIFICATE','VENDOR_INVOICE','METER_PAYMENT_RECEIPT'].includes(kind);
}
