/** Retain a single command's key when a request must be retried. */
export type TransitionAttempt = { body: string; key: string };
export function nextTransitionAttempt(previous: TransitionAttempt | null, payload: unknown, newKey: () => string): TransitionAttempt {
  const body = JSON.stringify(payload);
  return previous?.body === body ? previous : { body, key: newKey() };
}
