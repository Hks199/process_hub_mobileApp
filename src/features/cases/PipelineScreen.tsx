import React, { useEffect, useState } from 'react';
import { presetCaseDates, validateCaseDates, type CaseDateRange } from './dateFilter';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { ActionButton, ChoiceList, FormField } from '../../components/Controls';
import { styles as s } from '../../styles';
import type { CaseSummary } from '../../types';
import { label } from '../../utils/format';
import { filterLoadedCases } from './pipeline';
import { stageCounts } from './stages';

type Props = {
  dateRange:CaseDateRange; onDateRange:(range:CaseDateRange)=>void;
  cases: CaseSummary[]; search: string; stage: string; page: number; hasMore: boolean; busy: boolean;
  onSearch: (value: string) => void; onStage: (value: string) => void;
  onRefresh: () => void; onPrevious: () => void; onNext: () => void; onOpen: (id: string) => void;
};

export function PipelineScreen({ dateRange, onDateRange, cases, search, stage, page, hasMore, busy, onSearch, onStage, onRefresh, onPrevious, onNext, onOpen }: Props) {
  const [draft,setDraft]=useState(dateRange); const [dateError,setDateError]=useState('');
  useEffect(()=>setDraft(dateRange),[dateRange]);
  const shown = filterLoadedCases(cases, search, stage);
  const filtersActive = !!search || stage !== 'ALL';
  const stages = stageCounts(cases);
  return <>
    <Text style={s.title}>Customer pipeline</Text>
    <Text style={s.muted}>Review cases and open one to see its available actions.</Text>
    <Text style={s.heading}>Case creation date</Text><Text style={s.muted}>Filters all visible cases by creation date (UTC), before pagination.</Text><ChoiceList items={['ALL DATES','TODAY','LAST 7 DAYS','LAST 30 DAYS']} value="" disabled={busy} onChange={value=>{const key=value==='TODAY'?'today':value==='LAST 7 DAYS'?'week':value==='LAST 30 DAYS'?'month':'all';setDateError('');onDateRange(presetCaseDates(key))}}/><FormField title="From date (YYYY-MM-DD)" value={draft.from} onChange={value=>setDraft(old=>({...old,from:value}))} disabled={busy}/><FormField title="To date (YYYY-MM-DD)" value={draft.to} onChange={value=>setDraft(old=>({...old,to:value}))} disabled={busy}/><ActionButton title="Apply dates" secondary disabled={busy} onPress={()=>{const error=validateCaseDates(draft);setDateError(error||'');if(!error)onDateRange(draft)}}/>{!!dateError&&<Text accessibilityRole="alert">{dateError}</Text>}<Text style={s.muted}>{dateRange.from||dateRange.to?`Created ${dateRange.from||'any time'} through ${dateRange.to||'now'} (UTC).`:'Showing all creation dates.'}</Text>
    <Text style={s.heading}>Page overview</Text>
    <Text style={s.muted}>Counts cover only the {cases.length} cases on this page. Select a stage to filter this page.</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{gap:8,paddingVertical:12}}>{stages.map(item=><TouchableOpacity key={item.status} accessibilityRole="button" accessibilityState={{selected:stage===item.status,disabled:busy}} accessibilityLabel={`${label(item.status)}: ${item.count} cases on this page`} disabled={busy} onPress={()=>onStage(stage===item.status?'ALL':item.status)} style={{width:155,minHeight:60,padding:10,borderRadius:10,borderWidth:1,borderColor:stage===item.status?'#ef9d5d':'#e1e7f0',backgroundColor:stage===item.status?'#fff2e8':'#fff',flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}><Text style={{color:'#324563',fontSize:12,fontWeight:'700',flex:1}}>{label(item.status)}</Text><Text style={{color:'#14244c',fontWeight:'800',fontSize:18}}>{item.count}</Text></TouchableOpacity>)}</ScrollView>
    <Text style={s.heading}>Find a case</Text>
    <Text style={s.muted}>Search and stage filters apply only to this page.</Text>
    <FormField title="Search this page" value={search} onChange={onSearch} disabled={busy}/>
    <View style={s.field}><Text style={s.label}>Stage</Text>
    <ChoiceList items={['ALL', ...stages.map(item => item.status)]} value={stage} onChange={onStage} disabled={busy}/></View>
    {filtersActive && <ActionButton title="Clear filters" onPress={() => { onSearch(''); onStage('ALL'); }} secondary disabled={busy}/>}
    <ActionButton title="Refresh cases" onPress={onRefresh} secondary disabled={busy}/>
    <Text style={s.heading}>Customer cases</Text><Text style={s.muted}>{shown.length} {shown.length === 1 ? 'case' : 'cases'} shown on page {page + 1}</Text>
    {shown.map(item => <TouchableOpacity key={item._id} accessibilityRole="button" accessibilityLabel={`Open ${item.customer?.customerName || 'customer'}, ${label(item.status)}`} accessibilityState={{ disabled: busy }} disabled={busy} style={s.card} onPress={() => onOpen(item._id)}>
      <Text style={s.cardTitle}>{item.customer?.customerName || 'Customer'}</Text><Text style={s.muted}>{item.customer?.customerCode} / {item.customer?.mobileNumber}</Text><Text style={s.status}>{label(item.status)}</Text>
    </TouchableOpacity>)}
    {!shown.length && <Text style={s.empty}>{busy ? 'Loading cases…' : cases.length ? 'No cases on this page match your filters.' : 'No cases on this page. Refresh or check another page.'}</Text>}
    <Text style={s.muted}>Page {page + 1}</Text><ActionButton title="Previous page" onPress={onPrevious} secondary disabled={busy || page === 0}/><ActionButton title="Next page" onPress={onNext} secondary disabled={busy || !hasMore}/>
  </>;
}
