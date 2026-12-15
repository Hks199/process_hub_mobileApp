import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Case, CasePayment, PaymentPerson } from '../../types';
import { label } from '../../utils/format';

const name = (person?: PaymentPerson) => person && typeof person === 'object' ? person.name : 'Unknown';
const money = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const date = (value?: string) => value ? value.slice(0, 10) : 'Not provided';

export function DisbursementDetails({ item }: { item: Case }) {
  const summary = item.financialSummary;
  if (!summary) return null;
  const entries: { payment: CasePayment; status: string; tone: 'pending' | 'verified' | 'rejected' }[] = [
    ...(item.pendingDisbursement ? [{ payment: item.pendingDisbursement, status: 'Awaiting BDH verification', tone: 'pending' as const }] : []),
    ...(item.disbursements || []).map(payment => ({ payment, status: 'Verified', tone: 'verified' as const })),
    ...(item.rejectedDisbursements || []).map(payment => ({ payment, status: 'Rejected', tone: 'rejected' as const }))
  ];
  const metrics = [
    { title: 'Sanctioned loan', value: summary.sanctionedPaise }, { title: 'Verified', value: summary.verifiedPaise },
    { title: 'Awaiting verification', value: summary.pendingPaise }, { title: 'Outstanding balance', value: summary.remainingPaise },
    { title: 'Available to submit', value: summary.availablePaise }
  ];
  return <View style={styles.panel}>
    <View style={styles.header}><View style={styles.headerCopy}><Text style={styles.kicker}>BANKING OVERVIEW</Text><Text style={styles.heading}>Loan disbursement</Text><Text style={styles.description}>Track the sanctioned loan and every payment in one place.</Text></View><Text style={styles.status}>{summary.pendingPaise > 0 ? 'Awaiting BDH verification' : label(summary.disbursementStatus)}</Text></View>
    {summary.sanctionedPaise > 0 ? <><View style={styles.metrics}>{metrics.map(metric => <View key={metric.title} style={styles.metric}><Text style={styles.metricLabel}>{metric.title}</Text><Text style={styles.metricValue}>{money(metric.value)}</Text></View>)}</View><Text style={styles.note}>Outstanding balance includes any amount awaiting verification.</Text></> : <Text style={styles.empty}>No sanctioned loan has been recorded yet.</Text>}
    <View style={styles.recordsHeader}><View><Text style={styles.subheading}>Disbursement records</Text><Text style={styles.description}>Payment references and verification details</Text></View><Text style={styles.count}>{entries.length} {entries.length === 1 ? 'record' : 'records'}</Text></View>
    {entries.length === 0 ? <Text style={styles.empty}>No disbursements have been submitted yet.</Text> : entries.map(({ payment, status, tone }, index) => <View style={styles.record} key={payment._id || `${status}-${index}`}>
      <View style={styles.recordHeader}><View style={styles.headerCopy}><Text style={styles.recordLabel}>PAYMENT {index + 1}</Text><Text style={styles.recordAmount}>{money(payment.amountPaise ?? Math.round(payment.amount * 100))}</Text></View><Text style={[styles.badge, tone === 'verified' ? styles.verified : tone === 'rejected' ? styles.rejected : styles.pending]}>{status}</Text></View>
      <View style={styles.detail}><Text style={styles.detailLabel}>UTR number</Text><Text selectable style={styles.detailValue}>{payment.utr || 'Not provided'}</Text></View>
      <View style={styles.detail}><Text style={styles.detailLabel}>Submitted by</Text><Text style={styles.detailValue}>{name(payment.submittedBy)} · {date(payment.submittedAt)}</Text></View>
      {!!payment.disbursementDate && <View style={styles.detail}><Text style={styles.detailLabel}>Disbursement date</Text><Text style={styles.detailValue}>{date(payment.disbursementDate)}</Text></View>}
      {tone === 'verified' && <View style={styles.detail}><Text style={styles.detailLabel}>Verified by</Text><Text style={styles.detailValue}>{name(payment.verifiedBy)} · {date(payment.verifiedAt)}</Text></View>}
      {tone === 'rejected' && <><View style={styles.detail}><Text style={styles.detailLabel}>Rejected by</Text><Text style={styles.detailValue}>{name(payment.rejectedBy)} · {date(payment.rejectedAt)}</Text></View>{!!payment.reason && <View style={styles.reason}><Text style={styles.detailLabel}>Reason</Text><Text style={styles.detailValue}>{payment.reason}</Text></View>}</>}
    </View>)}
  </View>;
}

const styles = StyleSheet.create({
  panel: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dfe8f0', borderRadius: 18, padding: 18, marginVertical: 8 },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 12, justifyContent: 'space-between' }, headerCopy: { flex: 1, minWidth: 150 },
  kicker: { color: '#bf671e', fontSize: 10, fontWeight: '800', letterSpacing: 1 }, heading: { color: '#183654', fontSize: 21, fontWeight: '800', marginTop: 5 }, description: { color: '#6b7f91', fontSize: 12, lineHeight: 18, marginTop: 4 }, status: { color: '#215e83', backgroundColor: '#e9f4fb', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 14, overflow: 'hidden', fontSize: 11, fontWeight: '700' },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18 }, metric: { flexGrow: 1, flexBasis: '46%', backgroundColor: '#f4f8fc', borderWidth: 1, borderColor: '#e5edf5', borderRadius: 12, padding: 12 }, metricLabel: { color: '#687f94', fontSize: 11 }, metricValue: { color: '#183c5b', fontSize: 16, fontWeight: '800', marginTop: 6 }, note: { color: '#708294', fontSize: 11, lineHeight: 17, marginTop: 10 },
  recordsHeader: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 22, marginBottom: 12 }, subheading: { color: '#203f5e', fontSize: 16, fontWeight: '800' }, count: { color: '#526f88', backgroundColor: '#eef3f8', borderRadius: 12, overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 5, fontSize: 11, fontWeight: '700' },
  empty: { color: '#708294', backgroundColor: '#f8fafc', padding: 14, borderRadius: 10, marginTop: 12 }, record: { borderWidth: 1, borderColor: '#e2eaf1', borderRadius: 13, padding: 14, marginBottom: 10 }, recordHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 12 }, recordLabel: { fontSize: 10, color: '#7890a3', fontWeight: '800', letterSpacing: 0.8 }, recordAmount: { fontSize: 18, color: '#173a59', fontWeight: '800', marginTop: 3 }, badge: { overflow: 'hidden', borderRadius: 12, paddingHorizontal: 9, paddingVertical: 6, fontSize: 10, fontWeight: '800' }, verified: { color: '#18704d', backgroundColor: '#e4f6ed' }, pending: { color: '#97601c', backgroundColor: '#fff2da' }, rejected: { color: '#a63e41', backgroundColor: '#fff0ef' }, detail: { borderTopWidth: 1, borderTopColor: '#edf2f6', paddingTop: 9, marginTop: 8 }, detailLabel: { color: '#7a8da0', fontSize: 11 }, detailValue: { color: '#294a65', fontSize: 13, fontWeight: '600', marginTop: 3 }, reason: { backgroundColor: '#fff5f3', borderRadius: 8, padding: 10, marginTop: 10 }
});
