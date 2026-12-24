import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import type { CaseSummary } from '../../types';
import { label, roleLabel } from '../../utils/format';
import { stageColors } from './stageColors';

type Stage = { status: string; count: number };
type Page = { items: CaseSummary[]; nextCursor: string | null };
type Props = { stages: Stage[]; destinations: string[]; revision: CaseSummary[]; load: (stage: string, cursor: string | null) => Promise<Page>; onOpen: (id: string) => void; onMove: (id: string, stage: string) => void };

export function CaseBoard({ stages, destinations, revision, load, onOpen, onMove }: Props) {
  const [selected, setSelected] = useState('');
  const [moving, setMoving] = useState<string | null>(null);
  const [page, setPage] = useState<Page | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [cursors, setCursors] = useState<(string | null)[]>([null]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const stageKey = stages.map(item => item.status).join('|');
  const activeColors = stageColors(selected);
  useEffect(() => { generation.current++; setMoving(null); setPage(null); setPageIndex(0); setCursors([null]); setError(''); setLoading(false); setSelected(old => stages.some(item => item.status === old) ? old : stages[0]?.status || ''); }, [revision, stageKey]);
  useEffect(() => {
    if (!selected || !stages.some(item => item.status === selected)) return;
    const request = ++generation.current;
    setPage(null); setPageIndex(0); setCursors([null]); setError(''); setLoading(true);
    load(selected, null).then(result => { if (generation.current === request) setPage(result); }).catch(() => { if (generation.current === request) setError('Unable to load this stage. Please try again.'); }).finally(() => { if (generation.current === request) setLoading(false); });
    return () => { generation.current++; };
  }, [selected, revision, stageKey]);
  const changePage = async (index: number, cursor: string | null) => {
    if (loading) return;
    const request = generation.current; setLoading(true); setError('');
    try {
      const result = await load(selected, cursor);
      if (generation.current === request) {
        setPage(result); setPageIndex(index); setMoving(null);
        setCursors(old => [...old.slice(0, index), cursor]);
      }
    } catch { if (generation.current === request) setError('Unable to load this page. Please try again.'); }
    finally { if (generation.current === request) setLoading(false); }
  };
  return <View style={{ marginTop: 18 }}>
    <Text style={{ fontSize: 18, fontWeight: '700', color: '#153454' }}>Workflow board</Text>
    <Text style={{ color: '#62748a', marginTop: 4 }}>Choose a stage, then open a case to update it using the required forms.</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{ gap: 8, paddingVertical: 14 }}>
      {stages.map(item => { const colors = stageColors(item.status), active = selected === item.status; return <TouchableOpacity key={item.status} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => setSelected(item.status)} style={{ backgroundColor: active ? colors.accent : colors.background, borderWidth: 1, borderColor: active ? colors.accent : colors.border, borderRadius: 12, padding: 12, minWidth: 150 }}><Text style={{ color: active ? '#fff' : colors.accent, fontWeight: '700' }}>{label(item.status)}</Text><Text style={{ color: active ? '#fff' : colors.accent, marginTop: 5 }}>{item.count} cases</Text></TouchableOpacity>})}
    </ScrollView>
    {page?.items.map(item => <TouchableOpacity key={item._id} accessibilityRole="button" onPress={() => onOpen(item._id)} style={{ borderWidth: 1, borderColor: activeColors.border, borderLeftWidth: 4, borderLeftColor: activeColors.accent, backgroundColor: '#fff', borderRadius: 14, padding: 15, marginBottom: 10 }}><Text style={{ fontSize: 16, fontWeight: '700', color: '#173451' }}>{item.customer?.customerName || 'Customer'}</Text><Text style={{ color: '#62748a', marginTop: 4 }}>{item.customer?.customerCode || 'Code unavailable'} ? {item.customer?.district || 'District unavailable'}</Text>{item.updatedAt && <Text style={{ color: '#62748a', marginTop: 4 }}>Updated {new Date(item.updatedAt).toLocaleDateString()}</Text>}<Text style={{ color: '#62748a', marginTop: 8 }}>Stage owner: {item.stageOwners?.length ? item.stageOwners.map(owner => `${owner.name || 'Unassigned'} (${roleLabel(owner.role)})`).join(', ') : 'Not available'}</Text><Text style={{ color: '#176b92', fontWeight: '700', marginTop: 12 }}>Open case and available actions</Text><TouchableOpacity accessibilityRole="button" accessibilityLabel={`Move ${item.customer?.customerName || 'customer'} to another stage`} onPress={event => { event.stopPropagation(); setMoving(item._id); }} style={{marginTop: 12, padding: 10, backgroundColor: '#e7f2f7', borderRadius: 10}}><Text style={{color:'#176b92',fontWeight:'700'}}>Move to another stage</Text></TouchableOpacity>{moving===item._id && <View style={{marginTop:10}}><Text style={{color:'#62748a'}}>Choose a destination. Available transitions are checked before opening the form.</Text>{destinations.filter(stage=>stage!==item.status).map(stage=><TouchableOpacity key={stage} accessibilityRole="button" onPress={event=>{event.stopPropagation();setMoving(null);onMove(item._id,stage)}} style={{paddingVertical:9}}><Text style={{color:'#176b92'}}>{label(stage)}</Text></TouchableOpacity>)}<TouchableOpacity accessibilityRole="button" onPress={event=>{event.stopPropagation();setMoving(null)}}><Text style={{paddingVertical:8}}>Cancel</Text></TouchableOpacity></View>}</TouchableOpacity>)}
    {loading && <Text style={{ color: '#62748a', paddingVertical: 10 }}>Loading cases…</Text>}
    {error ? <Text accessibilityRole="alert" style={{color:'#b23c35',paddingVertical:10}}>{error}</Text> : null}
    {!loading && !error && page && !page.items.length && <Text style={{ color: '#62748a', paddingVertical: 10 }}>No cases in this stage.</Text>}
    {page ? <View style={{marginTop:8,gap:8}}><Text accessibilityRole="text" style={{color:'#62748a'}}>Page {pageIndex + 1} ? {page.items.length} cases shown ? {stages.find(item=>item.status===selected)?.count ?? 0} matching cases</Text><View style={{flexDirection:'row',gap:8}}><TouchableOpacity accessibilityRole="button" accessibilityState={{disabled:loading||pageIndex===0}} disabled={loading||pageIndex===0} onPress={()=>void changePage(pageIndex-1,cursors[pageIndex-1] ?? null)} style={{flex:1,padding:12,backgroundColor:'#e7f2f7',borderRadius:10,opacity:loading||pageIndex===0?0.5:1}}><Text style={{color:'#176b92',fontWeight:'700',textAlign:'center'}}>Previous</Text></TouchableOpacity><TouchableOpacity accessibilityRole="button" accessibilityState={{disabled:loading||!page.nextCursor}} disabled={loading||!page.nextCursor} onPress={()=>void changePage(pageIndex+1,page.nextCursor)} style={{flex:1,padding:12,backgroundColor:'#e7f2f7',borderRadius:10,opacity:loading||!page.nextCursor?0.5:1}}><Text style={{color:'#176b92',fontWeight:'700',textAlign:'center'}}>Next</Text></TouchableOpacity></View></View> : error && <TouchableOpacity accessibilityRole="button" onPress={()=>void changePage(0,null)}><Text style={{color:'#176b92',fontWeight:'700'}}>Retry</Text></TouchableOpacity>}

  </View>;
}
