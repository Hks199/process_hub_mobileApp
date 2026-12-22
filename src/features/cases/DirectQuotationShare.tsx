import { ErrorToast } from '../../components/Toast';
import React,{useState} from 'react';
import {Linking,Text,TouchableOpacity,View} from 'react-native';
import * as Crypto from 'expo-crypto';
import {File,Paths} from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import {apiRequestUrl} from '../../api';
import {styles as s} from '../../styles';

export function DirectQuotationShare({caseId,documentId,customerName,token}:{caseId:string;documentId:string;customerName:string;token:string}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const sendMessage=async()=>{if(busy)return;setBusy(true);setError('');try{
   const response=await fetch(apiRequestUrl(`/cases/${caseId}/quotations/${documentId}/share`),{headers:{Authorization:`Bearer ${token}`},redirect:'error'});
   if(!response.ok)throw new Error('Unable to create the quotation download link. Please try again.');
   const data=await response.json() as {url?:string};
   if(typeof data.url!=='string'||!data.url.startsWith('https://'))throw new Error('The quotation download link is unavailable.');
   const message=`Hello ${customerName}, welcome to Sunvika Pvt. Ltd.! Please review your solar quotation and let us know if you accept it. Download your quotation: ${data.url}\nThe download link is available for up to 24 hours.`;
   await Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`);
  }catch(e){setError(e instanceof Error?e.message:'Unable to open WhatsApp.')}finally{setBusy(false)}};
 const share=async()=>{if(busy)return;setBusy(true);setError('');try{
   if(!await Sharing.isAvailableAsync())throw new Error('File sharing is not available on this device.');
   const response=await fetch(apiRequestUrl(`/cases/${caseId}/quotations/${documentId}/content`),{headers:{Authorization:`Bearer ${token}`},redirect:'error'});
   if(!response.ok)throw new Error('Unable to download the quotation. Please try again.');
   if((response.headers.get('content-type')||'').split(';')[0]!=='application/pdf')throw new Error('The quotation is not a PDF.');
   const length=Number(response.headers.get('content-length')||0);if(length>10*1024*1024)throw new Error('The PDF is too large.');
   const data=await response.arrayBuffer();if(!data.byteLength||data.byteLength>10*1024*1024)throw new Error('The PDF is empty or too large.');
   const file=new File(Paths.cache,`quotation-${Crypto.randomUUID()}.pdf`);file.create();file.write(new Uint8Array(data));
   try{await Sharing.shareAsync(file.uri,{mimeType:'application/pdf',UTI:'com.adobe.pdf',dialogTitle:'Share quotation PDF'});}finally{setTimeout(()=>{try{if(file.exists)file.delete()}catch{}},30*60*1000)}
  }catch(e){setError(e instanceof Error?e.message:'Unable to share the PDF.')}finally{setBusy(false)}};
 return <View>{<ErrorToast message={error}/> }<TouchableOpacity style={s.button} disabled={busy} onPress={()=>void share()}><Text style={s.buttonText}>{busy?'Please wait…':'Share PDF'}</Text></TouchableOpacity><TouchableOpacity style={s.button} disabled={busy} onPress={()=>void sendMessage()}><Text style={s.buttonText}>Send message with download link</Text></TouchableOpacity><Text style={s.muted}>Choose WhatsApp to share the PDF, then send the message and its download link to the same recipient. The link is available for up to 24 hours.</Text></View>;
}
