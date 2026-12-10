import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { ActionButton, FormField } from '../../components/Controls';
import { styles as s } from '../../styles';

type Props = { city?:string; busy:boolean; onCreate:(fields:{city:string;bpNumber:string;agreementDate:string;tariff:string})=>void };
export function PpaForm({city='',busy,onCreate}:Props) {
 const [place,setPlace]=useState(city),[bp,setBp]=useState(''),[date,setDate]=useState(''),[tariff,setTariff]=useState('');
 return <View style={s.card}><Text style={s.teamCardHeading}>Power Purchase Agreement</Text><Text style={s.muted}>Customer name, address and capacity come from customer details. Confirm the city and enter the BP number and agreement date.</Text><FormField title="Agreement city" value={place} onChange={setPlace} disabled={busy}/><FormField title="BP number" value={bp} onChange={setBp} disabled={busy}/><FormField title="Agreement date (YYYY-MM-DD)" value={date} onChange={setDate} disabled={busy}/><FormField title="Tariff per kWh (optional)" value={tariff} onChange={setTariff} disabled={busy}/><Text style={s.muted}>If tariff is left empty, it remains blank in the agreement.</Text><ActionButton title="Create and preview PPA" disabled={busy||!place.trim()||!bp.trim()||!date} onPress={()=>onCreate({city:place.trim(),bpNumber:bp.trim(),agreementDate:date,tariff:tariff.trim()})}/></View>;
}
