/** Check rupee input using decimal digits, without rounding a fractional paise. */
export function positiveRupees(value: string, label: string): string {
  const trimmed = value.trim();
  const match = /^(\d{1,13})(?:\.(\d{1,2}))?$/.exec(trimmed);
  if (!match) throw new Error(`${label} must be a positive rupee amount with at most two decimal places.`);
  const paise = Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0'));
  if (!Number.isSafeInteger(paise) || paise <= 0) throw new Error(`${label} must be a positive rupee amount within the supported range.`);
  return trimmed;
}

export function dialerNumber(value: string): string {
  if (!/^\+?[0-9 ()-]+$/.test(value.trim())) throw new Error('The customer phone number is invalid.');
  const number = value.trim().replace(/[ ()-]/g, '');
  if (!/^\+?[0-9]{5,20}$/.test(number)) throw new Error('The customer phone number is invalid.');
  return number;
}

/** Only open web links supplied by an authenticated backend response. */
export function externalDocumentUrl(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) throw new Error();
    return url.href;
  } catch {
    throw new Error('The server returned an invalid document link.');
  }
}

export function validateWorkbookSize(size: number): void {
  if (!Number.isSafeInteger(size) || size < 1 || size > 2 * 1024 * 1024) throw new Error('Choose an XLSX workbook of at most 2 MB.');
}

export function validateDate(value: string, label: string, required = false): void {
  if (!value && !required) return;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`${label} must be a valid date in YYYY-MM-DD format.`);
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error(`${label} must be a valid date in YYYY-MM-DD format.`);
}
