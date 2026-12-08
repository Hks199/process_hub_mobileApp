export const label = (value: string): string => value === 'BANK_LOAN_DONE' ? 'Online Bank Loan Form Filled' : value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
