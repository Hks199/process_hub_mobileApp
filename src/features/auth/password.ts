/** Matches the backend's bcrypt input limits without requiring a native text encoder. */
export function utf8ByteLength(value: string): number {
  let bytes = 0;
  for (const character of value) {
    const code = character.codePointAt(0)!;
    bytes += code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4;
  }
  return bytes;
}

export function validatePasswordChange(current: string, next: string): string | null {
  const existing = current.trim();
  const password = next.trim();
  if (!existing || utf8ByteLength(existing) > 72) return 'Enter your current password.';
  if (password.length < 12 || utf8ByteLength(password) > 72) return 'Use at least 12 characters and no more than 72 UTF-8 bytes.';
  if (password === existing) return 'Choose a different password.';
  return null;
}

/** Avoid revealing account existence or lockout state during sign-in. */
export function loginFailureMessage(status: number): string | null {
  if (status === 401 || status === 403) return 'Invalid credentials or account temporarily locked.';
  if (status === 429) return 'Too many sign-in attempts. Please wait and try again.';
  return null;
}
