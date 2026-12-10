import React,{useState} from 'react';
import {Text,View} from 'react-native';
import {ActionButton,FormField} from '../../components/Controls';
import {styles as s} from '../../styles';
type Fields={division:string;pin:string;reference:string;bpNumber:string;applicationDate:string};
type Props={busy:boolean;onCreate:(fields:Fields)=>void};
export function CspdclForm({busy,onCreate}:Props){
 const [division,setDivision]=useState(''),[pin,setPin]=useState(''),[reference,setReference]=useState(''),[bpNumber,setBp]=useState(''),[applicationDate,setDate]=useState('');
 return <View style={s.card}><Text style={s.teamCardHeading}>Application for CSPDCL</Text><Text style={s.muted}>Name, address, district, state and capacity come from customer details. Enter the remaining application details.</Text><FormField title="CSPDCL division" value={division} onChange={setDivision} disabled={busy}/><FormField title="PIN code" value={pin} onChange={setPin} disabled={busy}/><FormField title="Application reference number" value={reference} onChange={setReference} disabled={busy}/><FormField title="BP number" value={bpNumber} onChange={setBp} disabled={busy}/><FormField title="Application date (YYYY-MM-DD)" value={applicationDate} onChange={setDate} disabled={busy}/><Text style={s.muted}>The application lists supporting documents; they are not attached automatically.</Text><ActionButton title="Create and preview application" disabled={busy||!division.trim()||!pin.trim()||!reference.trim()||!bpNumber.trim()||!applicationDate} onPress={()=>onCreate({division:division.trim(),pin:pin.trim(),reference:reference.trim(),bpNumber:bpNumber.trim(),applicationDate})}/></View>;
}
