import React, { useState } from 'react';
import { FlatList, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../../components/Controls';
import { styles as s } from '../../styles';

type Props={title:string;value:string;options:string[];onChange:(value:string)=>void;disabled?:boolean};
export function LocationSelect({title,value,options,onChange,disabled=false}:Props){
 const [open,setOpen]=useState(false),[search,setSearch]=useState('');
 const matches=options.filter(option=>option.toLowerCase().includes(search.trim().toLowerCase()));
 return <View style={s.field}><Text style={s.label}>{title}</Text><ActionButton title={value||`Select ${title.toLowerCase()}`} secondary disabled={disabled} onPress={()=>{setSearch('');setOpen(true)}}/><Modal visible={open} animationType="slide" onRequestClose={()=>setOpen(false)}><SafeAreaView style={{flex:1,backgroundColor:'#f5f7fb',padding:16}}><Text style={s.teamCardHeading}>Select {title.toLowerCase()}</Text><TextInput style={s.input} accessibilityLabel={`Search ${title}`} value={search} onChangeText={setSearch} placeholder={`Search ${title.toLowerCase()}`} autoCorrect={false}/><FlatList data={matches} keyExtractor={item=>item} keyboardShouldPersistTaps="handled" ListEmptyComponent={<Text style={s.empty}>No matches found.</Text>} renderItem={({item})=><TouchableOpacity accessibilityRole="button" onPress={()=>{onChange(item);setOpen(false)}} style={{padding:14,borderBottomWidth:1,borderColor:'#e1e8f0'}}><Text>{item}</Text></TouchableOpacity>}/><ActionButton title="Clear selection" secondary onPress={()=>{onChange('');setOpen(false)}}/><ActionButton title="Close" secondary onPress={()=>setOpen(false)}/></SafeAreaView></Modal></View>;
}
