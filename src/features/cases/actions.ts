/** These controls are advisory; the server authorizes every action. */
export type CaseActions = {
  caseId: string;
  status: string;
  version: number;
  availableTransitions: string[];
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
    : role === 'AH' ? ['AE', 'CP', 'RM'] : ['BH', 'ABDH','DISCOM'].includes(role || '') ? ['BE', 'ABDH'] : ['OH','AOH'].includes(role || '') ? ['OE', 'VDR', 'AOH'] : [];
  return roles.filter(candidate => {
    if (candidate === 'AOH') return ['DISBURSEMENT_DONE', 'SEND_TO_VENDOR', 'MATERIAL_NOT_AVAILABLE', 'MATERIAL_DISPATCHED', 'INSTALLATION_HOLD', 'INSTALLATION_IN_PROCESS', 'INSTALLATION_DONE', 'GENERATION_METER_SENT_TO_OH', 'GENERATION_METER_INSTALLED'].includes(status);
    if (candidate === 'AE') return customerVerified;
    if (candidate === 'CP' || candidate === 'RM' || candidate === 'ABDH') return true;
    if (candidate === 'BE') return ['NAME_CHANGE', 'NAME_CORRECTION', 'NAME_CHANGE_IN_PROCESS', 'NAME_CORRECTION_IN_PROCESS', 'BANK_LOAN', 'BANK_LOAN_DONE', 'DOCUMENT_SUBMITTED_TO_BANK', 'SUBSIDY_DONE', 'DISBURSEMENT_REJECTED'].includes(status);
    if (candidate === 'OE') return ['MATERIAL_DISPATCHED', 'INSTALLATION_HOLD', 'INSTALLATION_IN_PROCESS'].includes(status);
    return ['DISBURSEMENT_DONE', 'SEND_TO_VENDOR', 'MATERIAL_NOT_AVAILABLE'].includes(status);
  });
}
