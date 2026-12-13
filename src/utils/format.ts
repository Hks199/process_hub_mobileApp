const roleNames: Record<string, string> = {
  MD: 'Managing Director', PC: 'Process Coordinator', AH: 'Admin Head', AE: 'Admin Executive',
  BH: 'Bank and Discom Head (BDH)', ABDH: 'Assistant Bank and Discom Head (ABDH)', BE: 'BANK and DISCOM Executive', OH: 'Operation Head', AOH: 'Assistant Operation Head (AOH)', OE: 'Operation Executive',
  VDR: 'Vendor', DISCOM: 'Bank and Discom Head (BDH)', CP: 'Channel Partner', RM: 'Relationship Manager', ACCOUNTANT: 'Accountant'
};
export const roleLabel = (role: string): string => roleNames[role] ?? role;
export const label = (value: string): string => value === 'DISCOM' ? 'Discom' : roleNames[value] ? roleNames[value] : value === 'BANK_LOAN_DONE' ? 'Bank Loan Online Done' : value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
