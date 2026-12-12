export function dashboardFilterFields(role: string): [string, string][] {
  const fields: [string, string][] = [
    ['status', 'Status code'], ['department', 'Department'], ['employee', 'Employee user ID'],
    ['vendor', 'Vendor user ID'], ['district', 'District'], ['minCapacity', 'Min capacity (kW)'],
    ['maxCapacity', 'Max capacity (kW)'], ['installation', 'Installation: HOLD, IN_PROCESS, DONE'],
  ];
  if (['MD', 'PC', 'AH', 'BH', 'DISCOM', 'BE'].includes(role)) fields.push(
    ['bank', 'Bank'], ['loan', 'Loan progress code'], ['subsidy', 'Subsidy: SENT, IN_PROCESS, DONE'],
    ['disbursement', 'Disbursement: NONE, PARTIAL, FULL, PENDING']);
  return fields;
}
