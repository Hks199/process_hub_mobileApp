import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ActionButton, FormField } from '../../components/Controls';
import { styles as s } from '../../styles';
import type { Case } from '../../types';
type Material=Case['materials'][number];
type Draft={name:string;quantity:string;unit:string;specification:string;brand:string;remarks:string};
const blank=():Draft=>({name:'',quantity:'',unit:'',specification:'',brand:'',remarks:''});
export function MaterialEditor({initial,busy,onDirtyChange,onSave}:{initial:Material[];busy:boolean;onDirtyChange:(value:boolean)=>void;onSave:(materials:Material[],reason:string)=>void}) {
 const [rows,setRows]=useState<Draft[]>(()=>initial.length?initial.map(m=>({name:m.name,quantity:String(m.quantity),unit:m.unit||'',specification:m.specification||'',brand:m.brand||'',remarks:m.remarks||''})):[blank()]);
 const [reason,setReason]=useState('');
 const update=(index:number,key:keyof Draft,value:string)=>{setRows(old=>old.map((row,i)=>i===index?{...row,[key]:value}:row));onDirtyChange(true)};
 return <View style={layout.panel}>
  <View style={layout.heading}><View style={layout.headingText}><Text style={layout.kicker}>VENDOR HANDOFF</Text><Text style={layout.title}>Material requirements</Text><Text style={s.muted}>Review or add materials and save them before sending the case. Name and quantity are required.</Text></View><Text style={layout.count}>{rows.length} {rows.length===1?'item':'items'}</Text></View>
  {rows.map((row,index)=><View key={index} style={layout.item}><View style={layout.itemHeading}><Text style={s.cardTitle}>Material {index+1}</Text>{rows.length>1&&<ActionButton title="Remove" secondary disabled={busy} onPress={()=>{setRows(old=>old.filter((_,i)=>i!==index));onDirtyChange(true)}}/>}</View>
   <FormField title="Material name (required)" value={row.name} disabled={busy} onChange={v=>update(index,'name',v)}/>
   <View style={layout.fieldRow}><View style={layout.half}><FormField title="Quantity (required)" value={row.quantity} disabled={busy} onChange={v=>update(index,'quantity',v)}/></View><View style={layout.half}><FormField title="Unit" value={row.unit} disabled={busy} onChange={v=>update(index,'unit',v)}/></View></View>
   <View style={layout.fieldRow}><View style={layout.half}><FormField title="Specification" value={row.specification} disabled={busy} onChange={v=>update(index,'specification',v)}/></View><View style={layout.half}><FormField title="Brand" value={row.brand} disabled={busy} onChange={v=>update(index,'brand',v)}/></View></View>
   <FormField title="Material note" value={row.remarks} disabled={busy} onChange={v=>update(index,'remarks',v)}/>
  </View>)}
  <ActionButton title="+ Add material" secondary disabled={busy||rows.length>=100} onPress={()=>{setRows(old=>[...old,blank()]);onDirtyChange(true)}}/>
  <View style={layout.footer}><FormField title="Remark for this addition or change (required)" value={reason} disabled={busy} onChange={v=>{setReason(v);onDirtyChange(true)}}/><ActionButton title="Save materials" disabled={busy} onPress={()=>onSave(rows.map(row=>({...row,quantity:Number(row.quantity)})),reason)}/></View>
 </View>;
}
const layout=StyleSheet.create({
 panel:{backgroundColor:'#f7f9fc',borderColor:'#dfe7f1',borderWidth:1,borderRadius:15,padding:16,marginTop:16},
 heading:{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between',gap:10},
 headingText:{flex:1,minWidth:0},kicker:{fontSize:10,letterSpacing:1.2,fontWeight:'800',color:'#7386a2'},
 title:{fontSize:19,fontWeight:'800',color:'#17264b',marginTop:6,marginBottom:7},
 count:{overflow:'hidden',backgroundColor:'#e8eff7',color:'#506780',fontSize:11,fontWeight:'800',borderRadius:999,paddingHorizontal:10,paddingVertical:6},
 item:{backgroundColor:'#fff',borderColor:'#e1e9f2',borderWidth:1,borderRadius:12,padding:14,marginTop:14},
 itemHeading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},
 fieldRow:{flexDirection:'row',flexWrap:'wrap',gap:12},half:{flexGrow:1,flexBasis:120,minWidth:0},
 footer:{borderTopColor:'#e2eaf2',borderTopWidth:1,marginTop:18,paddingTop:2}
});
