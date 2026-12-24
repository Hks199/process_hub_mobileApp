export type PaymentPerson = {name:string;role?:string} | string | null;
export type CasePayment = {_id?:string;amount:number;amountPaise?:number;utr:string;submittedBy?:PaymentPerson;submittedAt?:string;disbursementDate?:string;verifiedBy?:PaymentPerson;verifiedAt?:string;rejectedBy?:PaymentPerson;rejectedAt?:string;reason?:string};
export type Case={vendorDisbursements?:{amountPaise:number;utr:string;disbursementDate?:string;verifiedAt?:string}[];loginDetails?:{referenceNumber?:string;electricityArrearsPaise?:number};dispatchReview?:{solar?:Partial<Record<'requiredCapacityKW'|'panelBrand'|'panelQuantity'|'panelCapacity'|'panelTechnology'|'batteryInverter'|'directInverter'|'systemType'|'phase',string>>;customerVerified?:string;vendorVerified?:string;conversationNotes?:string};assignedABDH?:{name:string};customerSource?:string;subsidy?:{status?:string;applicationReference?:string;submittedDate?:string;expectedAmountPaise?:number;completionDate?:string;actualAmountPaise?:number};metering?:Record<string,string>;__v?:number;materialRevision?:number;vendorDispatch?:{expectedDispatchDate?:string;remark?:string;dispatchedAt?:string};financialSummary?:{currency:string;sanctionedPaise:number;verifiedPaise:number;pendingPaise:number;remainingPaise:number;availablePaise:number;disbursementStatus:string};rejectedDisbursements?:CasePayment[];bankApprovalChecklist?:{document?:string;checked:string[];includesOdisha?:boolean;reviewedAt?:string};bankProgress?:{status?:string;bankName?:string;ifscCode?:string;branch?:string;loanReference?:string;expectedDisbursementDate?:string};followUps?:{_id:string;kind:string;note:string;dueAt:string;status:string}[];documentReadiness?:{ready:boolean;missing:string[];unverified:string[]};_id:string;status:string;availableTransitions:string[];discomAssignee?:{name:string;role?:string};discomAssigneeRole?:'CP'|'BE';bankAssignee?:{name:string;role?:string};bankAssigneeRole?:'CP'|'BE';assignedCP?:{name:string}; assignedRM?:{name:string}; assignedAE?:{name:string};assignedBE?:{name:string};assignedAOH?:{name:string};assignedOE?:{name:string};generationMeterAssignee?:{name:string};assignedVendor?:{name:string}; selectedVendor?:{_id:string;name:string;mobile?:string};adminReview?:{customerVerified?:boolean;documentReviews?:{document:string;decision:string}[]};customer:{__v?:number;district?:string;state?:string;email?:string;remark?:string;editHistory?:{_id:string;actorName:string;actorRole:string;at:string;changedFields:string[]}[];customerName:string;customerCode:string;mobileNumber:string;siteAddress:string;requiredCapacityKW?:number;panelBrand?:string;panelTechnology?:string;systemType?:string;phase?:string;panelQuantity?:string;panelCapacity?:string;rate?:string;batteryInverter?:string;directInverter?:string;paymentMode?:string};materials:{name:string;quantity:number;unit:string;specification?:string;brand?:string;remarks?:string}[];loanAmount?:number;loanAmountPaise?:number;pendingDisbursement?:CasePayment;disbursements?:CasePayment[];attachments:{_id:string;kind:string;category?:string}[];history:{_id:string;kind:string;toStatus?:string;at:string;remark?:string;actor:{name:string;role:string}|string|null;actorName?:string;actorRole?:string;before?:unknown;after?:unknown}[]};
export type Person={_id:string;name:string;email?:string;role:string;isActive:boolean;isRoot?:boolean;mobile?:string;employeeId?:string};

/** Fields returned by the paginated list; detail-only fields are not included. */
export type CaseSummary = {
  updatedAt?: string;
  stageOwners?: {role:string;name:string|null;scope:string}[];
  _id: string;
  status: string;
  customer: { customerName?: string; customerCode?: string; mobileNumber?: string; district?: string; siteAddress?: string; requiredCapacityKW?: number } | null;
  subsidy?: { status?: string };
  assignedAE?: { name: string } | null;
  generationMeterAssignee?: { name: string } | null;
  discomAssignee?: { name: string; role?: string } | null;
  discomAssigneeRole?: 'CP' | 'BE';
  bankAssignee?: { name: string; role?: string } | null;
  bankAssigneeRole?: 'CP' | 'BE';
  assignedCP?: { name: string } | null;
  assignedBE?: { name: string } | null;
};
