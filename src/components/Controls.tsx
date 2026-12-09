import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { styles as s } from '../styles';
import { label } from '../utils/format';

type ButtonProps = { title: string; onPress: () => void; secondary?: boolean; disabled?: boolean };

export function ActionButton({ title, onPress, secondary = false, disabled = false }: ButtonProps) {
  return <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} style={[s.button, secondary && s.secondary, disabled && { opacity: 0.6 }]} onPress={onPress}>
    <Text style={[s.buttonText, secondary && s.secondaryText]}>{title}</Text>
  </TouchableOpacity>;
}

type FieldProps = { title: string; value: string; onChange: (value: string) => void; secure?: boolean; disabled?: boolean };

export function FormField({ title, value, onChange, secure = false, disabled = false }: FieldProps) {
  const [visible, setVisible] = useState(false);
  return <View style={s.field}><Text style={s.label}>{title}</Text><View style={{position:'relative', justifyContent:'center'}}><TextInput accessibilityLabel={title} accessibilityState={{ disabled }} editable={!disabled} style={[s.input, secure && {paddingRight:56}]} value={value} onChangeText={onChange} secureTextEntry={secure && !visible} autoCapitalize="none" autoCorrect={false} />{secure && <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${visible ? 'Hide' : 'Show'} ${title.toLowerCase()}`} accessibilityState={{disabled, selected:visible}} disabled={disabled} onPress={()=>setVisible(old=>!old)} style={{position:'absolute',right:4,width:48,height:48,alignItems:'center',justifyContent:'center'}}><View accessible={false} style={{width:22,height:14,borderWidth:1.7,borderColor:'#43516a',borderRadius:12,alignItems:'center',justifyContent:'center'}}><View style={{width:6,height:6,borderWidth:1.5,borderColor:'#43516a',borderRadius:4}}/>{!visible && <View style={{position:'absolute',width:25,height:2,backgroundColor:'#43516a',transform:[{rotate:'45deg'}]}}/>}</View></TouchableOpacity>}</View></View>;
}

type ChoiceProps = { items: string[]; value: string; onChange: (value: string) => void; disabled?: boolean; badgeCounts?:Record<string,number> };

export function ChoiceList({ items, value, onChange, disabled = false, badgeCounts }: ChoiceProps) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.choices}>{items.map(item => <TouchableOpacity key={item} accessibilityRole="button" accessibilityState={{ selected: item === value, disabled }} accessibilityLabel={`${label(item)}${badgeCounts?.[item]?`, ${badgeCounts[item]} unread notifications`:''}`} disabled={disabled} style={[s.chip, item === value && s.chipActive, !!badgeCounts?.[item] && {flexDirection:'row',alignItems:'center'}]} onPress={() => onChange(item)}><Text style={item === value ? s.chipActiveText : s.chipText}>{label(item)}</Text>{!!badgeCounts?.[item]&&<View style={{backgroundColor:'#dc2626',borderRadius:12,minWidth:21,height:21,paddingHorizontal:5,alignItems:'center',justifyContent:'center',marginLeft:6}}><Text style={{color:'#fff',fontWeight:'700',fontSize:11}}>{badgeCounts[item]}</Text></View>}</TouchableOpacity>)}</ScrollView>;
}
