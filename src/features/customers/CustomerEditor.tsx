import { roleLabel } from '../../utils/format';
﻿import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { ActionButton, FormField } from '../../components/Controls';
import { styles as s } from '../../styles';

type Customer = {customerName:string;mobileNumber:string;siteAddress:string;district?:string;state?:string;email?:string;remark?:string;requiredCapacityKW?:number;systemType?:string;phase?:string;category?:string;rate?:string;__v?:number;editHistory?:{_id:string;actorName:string;actorRole:string;at:string;changedFields:string[]}[]};
type Props = {customer:Customer;busy:boolean;onSave:(data:Record<string,unknown>)=>void};
export function CustomerEditor({customer,busy,onSave}:Props) {
 const [editing,setEditing]=useState(false);
 const [values,setValues]=useState(()=>({customerName:customer.customerName||'',mobileNumber:customer.mobileNumber||'',siteAddress:customer.siteAddress||'',district:customer.district||'',state:customer.state||'',email:customer.email||'',remark:customer.remark||'',systemType:customer.systemType||'',phase:customer.phase||'',category:customer.category||'',rate:customer.rate||'',requiredCapacityKW:customer.requiredCapacityKW?.toString()||''}));
 const fields=[['customerName','Customer name'],['mobileNumber','Mobile number'],['siteAddress','Site address / village'],['district','District'],['state','State'],['email','Email'],['remark','Remark'],['requiredCapacityKW','Capacity (kW)'],['systemType','System type'],['phase','Phase'],['category','Customer category'],['rate','System price including GST (Rs)']] as const;
 return <View style={s.card}><Text style={s.heading}>Customer details and edit history</Text>{!editing?<ActionButton title="Edit customer details" disabled={busy||customer.__v===undefined} onPress={()=>setEditing(true)} secondary/>:<><Text style={s.muted}>Changes require customer details to be reviewed again.</Text>{fields.map(([key,title])=><FormField key={key} title={title} value={values[key]} onChange={value=>setValues(old=>({...old,[key]:value}))} disabled={busy}/>)}<ActionButton title="Save customer details" disabled={busy} onPress={()=>{const n=values.requiredCapacityKW.trim();onSave({...values,expectedVersion:customer.__v,requiredCapacityKW:n?Number(n):null})}}/><ActionButton title="Cancel" disabled={busy} onPress={()=>setEditing(false)} secondary/></>}{(customer.editHistory||[]).slice().reverse().map(entry=><Text key={entry._id} style={s.muted}>{entry.actorName} ({roleLabel(entry.actorRole)}) · {new Date(entry.at).toLocaleString()} · {entry.changedFields.join(', ')}</Text>)}</View>;
}
