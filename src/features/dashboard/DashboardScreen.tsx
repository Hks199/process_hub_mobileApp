import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ActionButton, FormField } from '../../components/Controls';
import { styles as s } from '../../styles';
import { label, roleLabel } from '../../utils/format';
import { dashboardFilterFields } from './filters';

export type Dashboard = {
  assignedWorkload?: { userId: string; name: string; role: string; count: number }[];
  stageAging: { status: string; count: number; averageDays: number; oldestDays: number }[];
  pendingFollowUps: number; total: number; byStatus: { status: string; count: number }[]; overdueFollowUps: number;
  financialSummary?: { sanctionedPaise: number; verifiedPaise: number; pendingPaise: number; remainingPaise: number };
};
type Props = {
  role: string; dashboard: Dashboard | null; from: string; to: string; filters: Record<string, string>; busy: boolean;
  onFrom: (value: string) => void; onTo: (value: string) => void; onFilter: (key: string, value: string) => void; onApply: () => void;
};

export function DashboardScreen({ role, dashboard, from, to, filters, busy, onFrom, onTo, onFilter, onApply }: Props) {
  return <>
    <Text style={s.title}>Dashboard</Text><Text style={s.muted}>Current stages and overdue follow-ups visible to your role. Filter by case creation dates (YYYY-MM-DD).</Text>
    <FormField title="From date" value={from} onChange={onFrom} disabled={busy}/><FormField title="To date" value={to} onChange={onTo} disabled={busy}/>
    {dashboardFilterFields(role).map(([key, title]) => <FormField key={key} title={title} value={filters[key] || ''} onChange={value => onFilter(key, value)} disabled={busy}/>)}
    <ActionButton title="Apply filters" onPress={onApply} secondary disabled={busy}/>
    {dashboard && <View style={d.results}>
      <Text style={d.kicker}>YOUR OVERVIEW</Text><Text style={d.title}>Results at a glance</Text><Text style={s.muted}>Summary for the last applied filters.</Text>
      <View style={d.metrics}>{[['Visible cases',dashboard.total],['Open follow-ups',dashboard.pendingFollowUps],['Overdue follow-ups',dashboard.overdueFollowUps]].map(([title,count])=><View key={title} style={d.metric}><Text style={d.metricLabel}>{title}</Text><Text style={d.metricNumber}>{count}</Text></View>)}</View>
      {dashboard.financialSummary && <View style={s.card}><Text style={d.kicker}>FINANCIAL OVERVIEW</Text><Text style={d.panelTitle}>Disbursement summary</Text>{[['Sanctioned',dashboard.financialSummary.sanctionedPaise],['Verified',dashboard.financialSummary.verifiedPaise],['Pending verification',dashboard.financialSummary.pendingPaise],['Remaining',dashboard.financialSummary.remainingPaise]].map(([title,amount])=><View style={d.row} key={title}><Text style={d.rowLabel}>{title}</Text><Text style={d.rowValue}>?{((amount as number)/100).toFixed(2)}</Text></View>)}</View>}
      <View style={s.card}><Text style={d.kicker}>TEAM WORKLOAD</Text><Text style={d.panelTitle}>Current assignments</Text>{dashboard.assignedWorkload?.length?dashboard.assignedWorkload.map(row=><View style={d.row} key={row.userId}><View style={d.rowContent}><Text style={d.rowLabel}>{row.name}</Text><Text style={s.muted}>{roleLabel(row.role)}</Text></View><Text style={d.rowValue}>{row.count} cases</Text></View>):<Text style={s.muted}>No assignments to show for these results.</Text>}</View>
      <View style={s.card}><Text style={d.kicker}>PIPELINE HEALTH</Text><Text style={d.panelTitle}>Time in current stage</Text>{dashboard.stageAging.length?dashboard.stageAging.map(row=><View style={d.row} key={row.status}><View style={d.rowContent}><Text style={d.rowLabel}>{label(row.status)}</Text><Text style={s.muted}>{row.count} cases</Text></View><View><Text style={d.rowValue}>{row.averageDays} days avg</Text><Text style={s.muted}>{row.oldestDays} days oldest</Text></View></View>):<Text style={s.muted}>No stage timing data for these results.</Text>}</View>
      <View style={s.card}><Text style={d.kicker}>CASE DISTRIBUTION</Text><Text style={d.panelTitle}>Cases by stage</Text>{dashboard.byStatus.length?dashboard.byStatus.map(row=><View style={d.row} key={row.status}><Text style={[d.rowLabel,d.rowContent]}>{label(row.status)}</Text><Text style={d.rowValue}>{row.count}</Text></View>):<Text style={s.muted}>No cases match these results.</Text>}</View>
    </View>}
  </>;
}

const d = StyleSheet.create({
  results:{marginTop:28},kicker:{fontSize:10,fontWeight:'800',letterSpacing:1.2,color:'#7b8ba5'},title:{fontSize:23,fontWeight:'800',color:'#17264b',marginTop:6,marginBottom:4},metrics:{flexDirection:'row',flexWrap:'wrap',gap:10,marginTop:16},metric:{flexGrow:1,flexBasis:130,backgroundColor:'#edf3fa',borderRadius:13,padding:15,borderWidth:1,borderColor:'#dfe8f3'},metricLabel:{color:'#576c89',fontWeight:'700',fontSize:12},metricNumber:{color:'#1a345d',fontSize:26,fontWeight:'800',marginTop:7},panelTitle:{fontSize:18,fontWeight:'800',color:'#17264b',marginTop:6,marginBottom:12},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12,borderTopWidth:1,borderTopColor:'#edf1f6',paddingVertical:12},rowContent:{flex:1},rowLabel:{color:'#2b3e60',fontSize:14,fontWeight:'700',flexShrink:1},rowValue:{color:'#1b355f',fontSize:14,fontWeight:'800',textAlign:'right'}
});
