import React from 'react';
import { Text, View } from 'react-native';
import { ActionButton } from '../../components/Controls';
import { styles as s } from '../../styles';
export function OdishaInspection({busy,onUpload}:{busy:boolean;onUpload:()=>void}) {
 return <View style={s.card}><Text style={s.teamCardHeading}>Odisha inspection report</Text><Text style={s.muted}>Upload the inspection report PDF. After saving, preview it and assign the DISCOM task.</Text><ActionButton title="Choose and upload inspection PDF" disabled={busy} onPress={onUpload}/></View>;
}
