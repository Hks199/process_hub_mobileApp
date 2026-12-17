import { departmentForStatus } from './department';

/** These controls are advisory; the server authorizes every action. */
export type CaseActions = {
  caseId: string;
  status: string;
  version: number;
  availableTransitions: string[]; assignmentIssue?: 'BANK_ASSIGNMENT_REQUIRED' | 'BANK_ASSIGNED_TO_OTHER';
  currentDepartments: string[];
  responsibleRoles: string[];
};

export function matchingActions(caseId: string, status: string, version: number | undefined, transitions: string[], actions: CaseActions): CaseActions | null {
  if (!Number.isSafeInteger(version) || actions.caseId !== caseId || actions.status !== status || actions.version !== version) return null;
  const permitted = new Set(transitions);
  return { ...actions, availableTransitions: actions.availableTransitions.filter(transition => permitted.has(transition)) };
}

export function assignmentRolesFor(role: string, status: string, customerVerified: boolean): string[] {
  const roles = role === 'MD' || role === 'PC' ? ['AE', 'BE', 'OE', 'VDR', 'CP', 'RM', 'ABDH', 'AOH']
    : role === 'AH' ? (['QUOTATION_SENT', 'CUSTOMER_VERIFICATION_DONE'].includes(status) ? ['AE'] : ['AE', 'CP', 'RM']) : ['BH', 'ABDH','DISCOM'].includes(role || '') ? ['BE', 'ABDH', ...(['BANK_LOAN_DONE', 'DOCUMENT_SUBMITTED_TO_BANK', 'PHS_DONE', 'LOAN_SANCTION_DONE', 'DISBURSEMENT_REJECTED', 'BANK_LOAN_DONE_WITH_NAME_CORRECTION', 'CORRECTION_DOCUMENT_REQUIRED', 'CORRECTION_DOCUMENT_PROVIDED', 'NAME_CORRECTION', 'NAME_CORRECTION_IN_PROCESS', 'NAME_CHANGE', 'NAME_DOCUMENT_SUBMITTED_TO_DISCOM', 'NAME_DOCUMENT_REQUIRED', 'NAME_DOCUMENT_PROVIDED', 'NAME_CHANGE_IN_PROCESS', 'DCR_DONE', 'FILE_SUBMITTED_TO_DISCOM_FOR_GENERATION_METER', 'GENERATION_METER_ISSUED', 'GENERATION_METER_INSTALLATION_DONE', 'NET_METERING_IN_PROCESS', 'NET_METERING_DONE', 'GENERATION_METER_SENT_TO_OH', 'GENERATION_METER_INSTALLED', 'INSPECTION_DONE', 'GENERATION_METER_ON'].includes(status) ? ['CP'] : [])] : ['OH','AOH'].includes(role || '') ? ['OE', 'VDR', 'AOH'] : [];
  return roles.filter(candidate => {
    if (candidate === 'AOH') return ['DISBURSEMENT_DONE', 'SEND_TO_VENDOR', 'MATERIAL_NOT_AVAILABLE', 'MATERIAL_DISPATCHED', 'MATERIAL_UNLOADED', 'INSTALLATION_HOLD', 'INSTALLATION_IN_PROCESS', 'INSTALLATION_DONE', 'GENERATION_METER_SENT_TO_OH', 'GENERATION_METER_INSTALLED'].includes(status);
    if (candidate === 'AE') return status === 'QUOTATION_SENT' || customerVerified;
    if (candidate === 'ABDH' && status === 'BANK_LOAN_DONE' && ['BH','ABDH','DISCOM'].includes(role)) return false;
    if (candidate === 'CP' || candidate === 'RM' || candidate === 'ABDH') return true;
    if (candidate === 'BE') return departmentForStatus(status) === 'DISCOM' || ['BANK_LOAN', 'BANK_LOAN_DONE', 'DOCUMENT_SUBMITTED_TO_BANK', 'PHS_DONE', 'LOAN_SANCTION_DONE', 'SUBSIDY_DONE', 'DISBURSEMENT_REJECTED'].includes(status);
    if (candidate === 'OE') return ['MATERIAL_DISPATCHED', 'MATERIAL_UNLOADED', 'INSTALLATION_HOLD', 'INSTALLATION_IN_PROCESS', 'GENERATION_METER_ISSUED', 'GENERATION_METER_INSTALLATION_DONE'].includes(status);
    return ['DISBURSEMENT_DONE', 'SEND_TO_VENDOR', 'MATERIAL_NOT_AVAILABLE'].includes(status);
  });
}
