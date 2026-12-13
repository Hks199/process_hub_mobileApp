import React from 'react';
import { Text, View } from 'react-native';
import type { Case, CasePayment, PaymentPerson } from '../../types';
import { styles as s } from '../../styles';
import { label } from '../../utils/format';

const name = (person?: PaymentPerson) => person && typeof person === 'object' ? person.name : 'Unknown';
const amount = (payment: CasePayment) => ((payment.amountPaise ?? Math.round(payment.amount * 100)) / 100).toFixed(2);
const date = (value?: string) => value ? value.slice(0, 10) : 'Not provided';
export function DisbursementDetails({ item }: { item: Case }) {
 const summary=item.financialSummary;if(!summary)return null;
 const entries=[...(item.pendingDisbursement?[{payment:item.pendingDisbursement,status:'Awaiting BDH verification'}]:[]),...(item.disbursements||[]).map(payment=>({payment,status:'Verified'})),...(item.rejectedDisbursements||[]).map(payment=>({payment,status:'Rejected'}))];
 return <View style={s.card}><Text style={s.heading}>Loan disbursement</Text><Text>{summary.pendingPaise>0?'Awaiting BDH verification':label(summary.disbursementStatus)}</Text>{summary.sanctionedPaise>0?<><Text>Sanctioned loan: ₹{(summary.sanctionedPaise/100).toFixed(2)}</Text><Text>Verified: ₹{(summary.verifiedPaise/100).toFixed(2)}</Text><Text>Awaiting verification: ₹{(summary.pendingPaise/100).toFixed(2)}</Text><Text>Outstanding balance (includes pending): ₹{(summary.remainingPaise/100).toFixed(2)}</Text><Text>Available to submit: ₹{(summary.availablePaise/100).toFixed(2)}</Text></>:<Text>No sanctioned loan has been recorded yet.</Text>}<Text style={s.heading}>Disbursement records</Text>{entries.length===0?<Text style={s.muted}>No disbursements have been submitted.</Text>:entries.map(({payment,status},index)=><View style={s.line} key={payment._id||`${status}-${index}`}><Text>{status} · ₹{amount(payment)}</Text><Text>UTR: {payment.utr||'Not provided'}</Text><Text>Submitted by: {name(payment.submittedBy)} · Submitted: {date(payment.submittedAt)}</Text>{!!payment.disbursementDate&&<Text>Disbursement date: {date(payment.disbursementDate)}</Text>}{status==='Verified'&&<Text>Verified by: {name(payment.verifiedBy)} · {date(payment.verifiedAt)}</Text>}{status==='Rejected'&&<Text>Rejected by: {name(payment.rejectedBy)} · {date(payment.rejectedAt)}{payment.reason?` · Reason: ${payment.reason}`:''}</Text>}</View>)}</View>;
}
