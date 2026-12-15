import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Case } from '../../types';

export function VendorDisbursements({ payments = [] }: { payments?: Case['vendorDisbursements'] }) {
  return <View style={s.panel}>
    <View style={s.header}><View style={s.headerCopy}><Text style={s.kicker}>PAYMENT OVERVIEW</Text><Text style={s.title}>Verified loan disbursements</Text><Text style={s.subtitle}>Payment details verified by the bank team.</Text></View><Text style={s.count}>{payments.length} {payments.length === 1 ? 'payment' : 'payments'}</Text></View>
    {payments.length === 0 ? <Text style={s.empty}>No verified disbursements are available yet.</Text> : payments.map((payment, index) => <View style={s.payment} key={`${payment.utr}-${index}`}>
      <View style={s.paymentHeader}><View style={s.headerCopy}><Text style={s.label}>DISBURSEMENT {index + 1}</Text><Text style={s.amount}>{`₹${(payment.amountPaise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</Text></View><Text style={s.badge}>✓ Verified</Text></View>
      <View style={s.utr}><Text style={s.label}>UTR NUMBER</Text><Text selectable style={s.utrValue}>{payment.utr || 'Not provided'}</Text></View>
      <View style={s.dates}><View style={s.date}><Text style={s.label}>DISBURSEMENT DATE</Text><Text style={s.value}>{payment.disbursementDate?.slice(0, 10) || 'Not provided'}</Text></View><View style={s.date}><Text style={s.label}>VERIFIED ON</Text><Text style={s.value}>{payment.verifiedAt?.slice(0, 10) || 'Not provided'}</Text></View></View>
    </View>)}
  </View>;
}

const s = StyleSheet.create({
  panel: { backgroundColor: '#fff', borderColor: '#dfeaf2', borderWidth: 1, borderRadius: 18, padding: 18, marginVertical: 8 },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }, headerCopy: { flex: 1, minWidth: 150 }, kicker: { color: '#bd681f', fontWeight: '800', fontSize: 10, letterSpacing: 1 }, title: { color: '#173955', fontSize: 20, fontWeight: '800', marginTop: 6 }, subtitle: { color: '#6e8294', fontSize: 12, lineHeight: 18, marginTop: 5 }, count: { overflow: 'hidden', color: '#376a88', backgroundColor: '#edf5fa', paddingVertical: 7, paddingHorizontal: 10, borderRadius: 14, fontSize: 11, fontWeight: '700' },
  empty: { color: '#6e8294', backgroundColor: '#f7fafc', padding: 16, marginTop: 16, borderRadius: 10 }, payment: { borderWidth: 1, borderColor: '#dce9ed', borderRadius: 14, padding: 15, marginTop: 14, backgroundColor: '#fbfdfd' }, paymentHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }, label: { color: '#738b9b', fontWeight: '800', fontSize: 10, letterSpacing: .6 }, amount: { color: '#153e59', fontWeight: '800', fontSize: 22, marginTop: 5 }, badge: { overflow: 'hidden', color: '#18704d', backgroundColor: '#e3f6ea', borderRadius: 14, paddingVertical: 7, paddingHorizontal: 10, fontSize: 11, fontWeight: '800' }, utr: { backgroundColor: '#f0f6f8', borderRadius: 10, padding: 11, marginTop: 14 }, utrValue: { color: '#254c61', fontWeight: '700', fontSize: 14, marginTop: 5 }, dates: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 15 }, date: { flexGrow: 1, flexBasis: '44%' }, value: { color: '#35556a', fontSize: 13, fontWeight: '700', marginTop: 5 }
});
