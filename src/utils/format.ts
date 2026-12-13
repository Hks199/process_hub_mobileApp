const roleNames: Record<string, string> = {
  MD: 'Managing Director', PC: 'Process Coordinator', AH: 'Admin Head', AE: 'Admin Executive',
  BH: 'Bank Head', BE: 'BANK and DISCOM Executive', OH: 'Operation Head', OE: 'Operation Executive',
  VDR: 'Vendor', DISCOM: 'Distribution Company (DISCOM)', CP: 'Channel Partner', RM: 'Relationship Manager'
};
export const roleLabel = (role: string): string => roleNames[role] ?? role;
export const label = (value: string): string => roleNames[value] ? roleNames[value] : value === 'BANK_LOAN_DONE' ? 'Bank Loan Online Done' : value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
