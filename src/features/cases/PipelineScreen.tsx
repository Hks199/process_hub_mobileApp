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
    <Text style={s.title}>Customer pipeline</Text><Text style={s.muted}>Review cases and open one to see its available actions.</Text>
    <View style={s.teamHero}><Text style={s.teamHeroKicker}>CASE MANAGEMENT</Text><Text style={s.teamHeroTitle}>Keep every case moving.</Text><Text style={s.teamHeroText}>Review your customer cases and track workflow progress.</Text><View style={s.teamStats}><View><Text style={s.teamStatNumber}>{cases.length}</Text><Text style={s.teamHeroText}>Cases on this page</Text></View><View><Text style={s.teamStatNumber}>{stages.filter(item=>item.count>0).length}</Text><Text style={s.teamHeroText}>Stages with cases</Text></View></View></View>
    <View style={s.card}><Text style={s.teamKicker}>DATE RANGE</Text><Text style={s.teamCardHeading}>Case creation date</Text><Text style={s.muted}>Filters all visible cases by creation date (UTC), before pagination.</Text><ChoiceList items={['ALL DATES','TODAY','LAST 7 DAYS','LAST 30 DAYS']} value="" disabled={busy} onChange={value=>{const key=value==='TODAY'?'today':value==='LAST 7 DAYS'?'week':value==='LAST 30 DAYS'?'month':'all';setDateError('');onDateRange(presetCaseDates(key))}}/><FormField title="From date (YYYY-MM-DD)" value={draft.from} onChange={value=>setDraft(old=>({...old,from:value}))} disabled={busy}/><FormField title="To date (YYYY-MM-DD)" value={draft.to} onChange={value=>setDraft(old=>({...old,to:value}))} disabled={busy}/><ActionButton title="Apply dates" secondary disabled={busy} onPress={()=>{const error=validateCaseDates(draft);setDateError(error||'');if(!error)onDateRange(draft)}}/>{!!dateError&&<Text accessibilityRole="alert">{dateError}</Text>}<Text style={[s.muted,{marginTop:12}]}>{dateRange.from||dateRange.to?`Created ${dateRange.from||'any time'} through ${dateRange.to||'now'} (UTC).`:'Showing all creation dates.'}</Text></View>
    <View style={s.card}><Text style={s.teamKicker}>CASE MANAGEMENT</Text><Text style={s.teamCardHeading}>Customer cases</Text><Text style={s.muted}>Search and stage filters apply only to this page.</Text><FormField title="Search this page" value={search} onChange={onSearch} disabled={busy}/><View style={s.field}><Text style={s.label}>Stage</Text><ChoiceList items={['ALL', ...stages.map(item => item.status)]} value={stage} onChange={onStage} disabled={busy}/></View>{filtersActive && <ActionButton title="Clear filters" onPress={() => { onSearch(''); onStage('ALL'); }} secondary disabled={busy}/>}<ActionButton title="Refresh cases" onPress={onRefresh} secondary disabled={busy}/>
    <Text style={[s.muted,{marginTop:18}]}>{shown.length} {shown.length === 1 ? 'case' : 'cases'} shown on page {page + 1}</Text>
    {shown.map(item => <TouchableOpacity key={item._id} accessibilityRole="button" accessibilityLabel={`Open ${item.customer?.customerName || 'customer'}, ${label(item.status)}`} accessibilityState={{ disabled: busy }} disabled={busy} style={s.pipelineCase} onPress={() => onOpen(item._id)}><View style={s.pipelineCaseHeader}><View style={s.teamAvatar}><Text style={s.teamAvatarText}>{(item.customer?.customerName || 'C').trim().slice(0,1).toUpperCase()}</Text></View><View style={{flex:1}}><Text style={s.cardTitle}>{item.customer?.customerName || 'Customer'}</Text><Text style={s.muted}>{item.customer?.customerCode || 'Code unavailable'} ? {item.customer?.mobileNumber || 'No phone'}</Text><Text style={s.muted}>Admin executive (AE): {item.assignedAE?.name || 'Unassigned'}</Text></View><Text style={s.pipelineArrow}>?</Text></View><Text style={s.status}>{label(item.status)}</Text></TouchableOpacity>)}
    {!shown.length && <Text style={s.empty}>{busy ? 'Loading cases?' : cases.length ? 'No cases on this page match your filters.' : 'No cases on this page. Refresh or check another page.'}</Text>}<Text style={[s.muted,{marginTop:16}]}>Page {page + 1} ? {cases.length} {cases.length===1?'case':'cases'} loaded</Text><ActionButton title="Previous page" onPress={onPrevious} secondary disabled={busy || page === 0}/><ActionButton title="Next page" onPress={onNext} secondary disabled={busy || !hasMore}/></View>
    <View style={s.card}><Text style={s.teamKicker}>WORKFLOW OVERVIEW ? PAGE {page+1}</Text><Text style={s.teamCardHeading}>Page overview</Text><Text style={s.muted}>Counts cover only the {cases.length} cases on this page. Select a stage to filter this page.</Text><ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{gap:8,paddingTop:14}}>{stages.map(item=><TouchableOpacity key={item.status} accessibilityRole="button" accessibilityState={{selected:stage===item.status,disabled:busy}} accessibilityLabel={`${label(item.status)}: ${item.count} cases on this page`} disabled={busy} onPress={()=>onStage(stage===item.status?'ALL':item.status)} style={[s.pipelineStage,stage===item.status&&s.pipelineStageActive]}><Text style={s.pipelineStageText}>{label(item.status)}</Text><Text style={s.pipelineStageCount}>{item.count}</Text></TouchableOpacity>)}</ScrollView></View>
  </>;
}
