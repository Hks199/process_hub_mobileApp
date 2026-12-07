/** The exact command is kept only in memory for the current signed-in session. */
export type TransitionAttempt = { caseId: string; body: string; key: string };

export function createTransitionAttempt(caseId: string, payload: unknown, newKey: () => string): TransitionAttempt {
  return { caseId, body: JSON.stringify(payload), key: newKey() };
}

/** A retry always uses the original serialized command, never current form values. */
export function transitionRequest(attempt: TransitionAttempt): { path: string; body: string; key: string } {
  return { path: `/cases/${attempt.caseId}/transition`, body: attempt.body, key: attempt.key };
}

/** A timeout, transport failure, server failure or rate limit can leave the outcome unknown. */
export function outcomeMayBeUnknown(status?: number): boolean {
  return status === undefined || status === 408 || status === 429 || status >= 500;
}
