import React from 'react';
import { Text, View } from 'react-native';
import { ActionButton, FormField } from '../../components/Controls';
import { styles as s } from '../../styles';
import { label } from '../../utils/format';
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
    {dashboard && <>
      <Text style={s.heading}>{dashboard.total} visible cases</Text><Text>{dashboard.pendingFollowUps} open follow-ups / {dashboard.overdueFollowUps} overdue</Text>
      {dashboard.financialSummary && <Text>Sanctioned: ₹{(dashboard.financialSummary.sanctionedPaise / 100).toFixed(2)} / Verified: ₹{(dashboard.financialSummary.verifiedPaise / 100).toFixed(2)} / Pending: ₹{(dashboard.financialSummary.pendingPaise / 100).toFixed(2)} / Remaining: ₹{(dashboard.financialSummary.remainingPaise / 100).toFixed(2)}</Text>}
      {dashboard.assignedWorkload && <Text style={s.heading}>Current assignments</Text>}
      {dashboard.assignedWorkload?.map(row => <Text key={row.userId}>{row.name} ({row.role}): {row.count} cases / ID: {row.userId}</Text>)}
      <Text style={s.heading}>Time in current stage</Text>
      {dashboard.stageAging.map(row => <Text key={row.status}>{label(row.status)}: {row.averageDays} days average / {row.oldestDays} days oldest</Text>)}
      {dashboard.byStatus.map(row => <View style={s.card} key={row.status}><Text>{label(row.status)}: {row.count}</Text></View>)}
    </>}
  </>;
}
