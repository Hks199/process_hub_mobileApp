import React from 'react';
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
  return <View style={s.field}><Text style={s.label}>{title}</Text><TextInput accessibilityLabel={title} accessibilityState={{ disabled }} editable={!disabled} style={s.input} value={value} onChangeText={onChange} secureTextEntry={secure} autoCapitalize="none" /></View>;
}

type ChoiceProps = { items: string[]; value: string; onChange: (value: string) => void; disabled?: boolean };

export function ChoiceList({ items, value, onChange, disabled = false }: ChoiceProps) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.choices}>{items.map(item => <TouchableOpacity key={item} accessibilityRole="button" accessibilityState={{ selected: item === value, disabled }} accessibilityLabel={label(item)} disabled={disabled} style={[s.chip, item === value && s.chipActive]} onPress={() => onChange(item)}><Text style={item === value ? s.chipActiveText : s.chipText}>{label(item)}</Text></TouchableOpacity>)}</ScrollView>;
}
