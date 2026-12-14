import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { bankPdfItems } from './bankPdfItems';

type Props = { checked: string[]; onChange?: (value: string[]) => void; odisha: boolean; reviewed?: boolean; onReviewed?: (value: boolean) => void; readonly?: boolean };

export function BankPdfChecklist({ checked, onChange, odisha, reviewed, onReviewed, readonly = false }: Props) {
  const items = bankPdfItems.filter(([key]) => key !== 'ODISHA_METER_REFERENCE_ELECTRIC_BILL' || odisha);
  const count = items.filter(([key]) => checked.includes(key)).length;
  return <View style={styles.panel}>
    <View style={styles.header}>
      <View style={styles.headerText}><Text style={styles.eyebrow}>DOCUMENT REVIEW</Text><Text style={styles.title}>Approval PDF checklist</Text><Text style={styles.description}>{readonly ? 'Documents marked present during the review.' : 'Open the PDF and select the documents you find inside.'}</Text></View>
      <View style={styles.count}><Text style={styles.countNumber}>{count} / {items.length}</Text><Text style={styles.countLabel}>PRESENT</Text></View>
    </View>
    {!readonly && <Text style={styles.tip}>Manual review · Leave items unchecked if they are not in the PDF.</Text>}
    <View style={styles.list}>{items.map(([key, title]) => {
      const selected = checked.includes(key);
      return <Pressable key={key} disabled={readonly} accessibilityRole="checkbox" accessibilityState={{ checked: selected, disabled: readonly }} accessibilityLabel={title} onPress={() => { onChange?.(selected ? checked.filter(value => value !== key) : [...checked, key]); onReviewed?.(false); }} style={[styles.item, selected && styles.itemSelected]}>
        <View style={[styles.box, selected && styles.boxSelected]}><Text style={styles.check}>{selected ? '✓' : ''}</Text></View><Text style={styles.itemText}>{title}</Text><Text style={[styles.itemStatus, selected && styles.present]}>{selected ? 'Present' : 'Not marked'}</Text>
      </Pressable>;
    })}</View>
    {!readonly && <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!reviewed }} onPress={() => onReviewed?.(!reviewed)} style={[styles.confirm, reviewed && styles.confirmSelected]}><View style={[styles.box, reviewed && styles.boxSelected]}><Text style={styles.check}>{reviewed ? '✓' : ''}</Text></View><View style={styles.confirmText}><Text style={styles.confirmTitle}>Confirm your review</Text><Text style={styles.confirmHint}>I reviewed the PDF and marked the documents present.</Text></View></Pressable>}
  </View>;
}
const styles = StyleSheet.create({
  panel:{backgroundColor:'#f7faff',borderWidth:1,borderColor:'#dce6f4',borderRadius:16,padding:16,marginVertical:12}, header:{flexDirection:'row',alignItems:'flex-start',gap:10},headerText:{flex:1},eyebrow:{fontSize:10,fontWeight:'800',letterSpacing:1,color:'#d66a12'},title:{fontSize:18,fontWeight:'800',color:'#18345b',marginTop:5},description:{color:'#657995',fontSize:13,lineHeight:19,marginTop:5},count:{backgroundColor:'#eaf1ff',borderRadius:10,paddingHorizontal:10,paddingVertical:8,alignItems:'center'},countNumber:{color:'#285083',fontWeight:'800',fontSize:13},countLabel:{color:'#6c819d',fontSize:9,fontWeight:'800',marginTop:2},tip:{color:'#6b5c40',fontSize:12,lineHeight:18,backgroundColor:'#fff5e7',borderRadius:9,padding:10,marginTop:14},list:{gap:7,marginTop:14},item:{flexDirection:'row',alignItems:'center',gap:10,padding:11,backgroundColor:'#fff',borderWidth:1,borderColor:'#e1e9f3',borderRadius:10},itemSelected:{borderColor:'#a9d9c3',backgroundColor:'#f2fbf6'},box:{width:22,height:22,borderRadius:6,borderWidth:1.5,borderColor:'#a9b9cc',alignItems:'center',justifyContent:'center',backgroundColor:'#fff'},boxSelected:{backgroundColor:'#21865e',borderColor:'#21865e'},check:{color:'#fff',fontWeight:'800',fontSize:14},itemText:{flex:1,color:'#243b59',fontSize:13,lineHeight:18,fontWeight:'600'},itemStatus:{fontSize:10,color:'#8190a5'},present:{color:'#23805d',fontWeight:'700'},confirm:{flexDirection:'row',alignItems:'center',gap:10,backgroundColor:'#fff',borderWidth:1,borderColor:'#c7d7ed',borderRadius:11,padding:13,marginTop:14},confirmSelected:{backgroundColor:'#eef9f3',borderColor:'#a9d9c3'},confirmText:{flex:1},confirmTitle:{fontWeight:'800',color:'#1e3b5f',fontSize:13},confirmHint:{color:'#647791',fontSize:12,lineHeight:17,marginTop:3}
});
