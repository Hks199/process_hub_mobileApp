import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { ActionButton, ChoiceList, FormField } from '../../components/Controls';
import { styles as s } from '../../styles';
import type { CaseSummary } from '../../types';
import { label } from '../../utils/format';
import { filterLoadedCases } from './pipeline';

type Props = {
  cases: CaseSummary[]; search: string; stage: string; hasMore: boolean; busy: boolean;
  onSearch: (value: string) => void; onStage: (value: string) => void;
  onRefresh: () => void; onLoadMore: () => void; onOpen: (id: string) => void;
};

export function PipelineScreen({ cases, search, stage, hasMore, busy, onSearch, onStage, onRefresh, onLoadMore, onOpen }: Props) {
  const shown = filterLoadedCases(cases, search, stage);
  return <>
    <Text style={s.title}>Customer pipeline</Text>
    <Text style={s.muted}>Search filters the cases loaded so far.</Text>
    <View style={s.summaryRow}>
      <View style={s.summary}><Text style={s.summaryNumber}>{cases.length}</Text><Text style={s.muted}>Cases loaded</Text></View>
      <View style={s.summary}><Text style={s.summaryNumber}>{cases.filter(item => item.subsidy?.status === 'DONE' || item.status === 'SUBSIDY_DONE').length}</Text><Text style={s.muted}>Subsidy done (loaded)</Text></View>
    </View>
    <FormField title="Search loaded cases" value={search} onChange={onSearch} disabled={busy}/>
    <Text style={s.label}>Stage</Text>
    <ChoiceList items={['ALL', ...[...new Set(cases.map(item => item.status))].sort()]} value={stage} onChange={onStage} disabled={busy}/>
    <ActionButton title="Refresh cases" onPress={onRefresh} secondary disabled={busy}/>
    {shown.map(item => <TouchableOpacity key={item._id} accessibilityRole="button" accessibilityLabel={`Open ${item.customer?.customerName || 'customer'}, ${label(item.status)}`} accessibilityState={{ disabled: busy }} disabled={busy} style={s.card} onPress={() => onOpen(item._id)}>
      <Text style={s.cardTitle}>{item.customer?.customerName || 'Customer'}</Text><Text style={s.muted}>{item.customer?.customerCode} / {item.customer?.mobileNumber}</Text><Text style={s.status}>{label(item.status)}</Text>
    </TouchableOpacity>)}
    {!shown.length && <Text style={s.empty}>{cases.length ? 'No loaded cases match your search.' : 'No cases are available for your role yet.'}</Text>}
    {hasMore && <ActionButton title="Load more cases" onPress={onLoadMore} secondary disabled={busy}/>}
  </>;
}
