import type { CaseSummary } from '../../types';

/** Search and stage counts intentionally cover only the locally loaded page(s). */
export function filterLoadedCases(cases: CaseSummary[], search: string, stage: string): CaseSummary[] {
  const query = search.trim().toLowerCase();
  return cases.filter(item =>
    (!query || [item.customer?.customerName, item.customer?.customerCode, item.customer?.mobileNumber]
      .some(value => value?.toLowerCase().includes(query))) &&
    (stage === 'ALL' || item.status === stage));
}
