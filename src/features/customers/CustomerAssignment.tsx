import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { styles as s } from '../../styles';
import type { Person } from '../../types';

type Props={people:Person[];role:'CP'|'RM';value:string;onChange:(id:string)=>void;disabled:boolean};
export function CustomerAssignment({people,role,value,onChange,disabled}:Props){
 const [search,setSearch]=useState(''),[open,setOpen]=useState(false);
 const title=role==='CP'?'Channel Partner':'Relationship Manager';
 const matches=people.filter(person=>person.role===role&&person.isActive&&`${person.name} ${person.email||''}`.toLowerCase().includes(search.trim().toLowerCase()));
 const selected=people.find(person=>person._id===value&&person.role===role&&person.isActive);
 return <View style={s.field}><Text style={s.label}>{title} (optional)</Text><View style={{flexDirection:'row',alignItems:'center'}}><TextInput accessibilityLabel={`Search or select ${title}`} accessibilityState={{expanded:open,disabled}} editable={!disabled} style={[s.input,{flex:1}]} placeholder={`Search or select ${title.toLowerCase()}`} value={open?search:selected?.name||''} autoCorrect={false} onPressIn={()=>{if(!open){setSearch('');setOpen(true)}}} onFocus={()=>{setSearch('');setOpen(true)}} onChangeText={text=>{setSearch(text);if(value)onChange('');setOpen(true)}}/>{!!value&&<TouchableOpacity accessibilityRole="button" accessibilityLabel={`Clear ${title}`} disabled={disabled} onPress={()=>{onChange('');setSearch('');setOpen(false)}} style={{padding:12}}><Text>✕</Text></TouchableOpacity>}</View>
 {open&&<View style={{backgroundColor:'#fff',borderWidth:1,borderColor:'#dce7f0',borderRadius:10,padding:4}}>{matches.slice(0,12).map(person=><TouchableOpacity accessibilityRole="button" key={person._id} disabled={disabled} onPress={()=>{onChange(person._id);setSearch('');setOpen(false)}} style={{padding:12,borderBottomWidth:1,borderBottomColor:'#eef2f6'}}><Text style={s.cardTitle}>{person.name}</Text>{!!person.email&&<Text style={s.muted}>{person.email}</Text>}</TouchableOpacity>)}{matches.length>12&&<Text style={s.muted}>Showing 12 matches. Refine your search to see more.</Text>}{!matches.length&&<Text style={s.muted}>No active {title.toLowerCase()} found.</Text>}<TouchableOpacity accessibilityRole="button" onPress={()=>{setOpen(false);setSearch('')}} style={{padding:12}}><Text>Close options</Text></TouchableOpacity></View>}</View>;
}
