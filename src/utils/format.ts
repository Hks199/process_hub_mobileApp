const roleNames: Record<string, string> = {
  MD: 'Managing Director', PC: 'Process Coordinator', AH: 'Admin Head', AE: 'Admin Executive',
  BH: 'Bank and Discom Head (BDH)', ABDH: 'Assistant Bank and Discom Head (ABDH)', BE: 'BANK and DISCOM Executive', OH: 'Operation Head', AOH: 'Assistant Operation Head (AOH)', OE: 'Operation Executive',
  VDR: 'Vendor', DISCOM: 'Bank and Discom Head (BDH)', CP: 'Channel Partner', RM: 'Relationship Manager', ACCOUNTANT: 'Accountant'
};
export const roleLabel = (role: string): string => roleNames[role] ?? role;
export const label = (value: string): string => value === 'BANK_LOAN_DONE_WITH_NAME_CORRECTION' ? 'Bank Loan Online Done With Name Correction' : value === 'CORRECTION_DOCUMENT_REQUIRED' ? 'Document Required' : value === 'CORRECTION_DOCUMENT_PROVIDED' ? 'Document Provided' : value === 'NAME_DOCUMENT_SUBMITTED_TO_DISCOM' ? 'Submitted to DISCOM' : value === 'NAME_DOCUMENT_REQUIRED' ? 'Document Required' : value === 'NAME_DOCUMENT_PROVIDED' ? 'Document Provided' : value === 'NAME_CHANGE_IN_PROCESS' ? 'Name Change in Progress' : value === 'NAME_MODIFICATION_DONE' ? 'Name Changes Done' : value === 'DISCOM' ? 'Discom' : roleNames[value] ? roleNames[value] : value === 'BANK_LOAN_DONE' ? 'Bank Loan Online Done' : value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
