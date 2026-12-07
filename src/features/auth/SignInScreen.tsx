import React from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ActionButton, FormField } from '../../components/Controls';
import { styles as s } from '../../styles';

type Props = {
  identifier: string;
  password: string;
  busy: boolean;
  onIdentifierChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
};

export function SignInScreen({ identifier, password, busy, onIdentifierChange, onPasswordChange, onSubmit }: Props) {
  return <SafeAreaView style={s.root}><StatusBar style="dark"/><ScrollView contentContainerStyle={s.login}>
    <View style={s.brandContainer}><Image source={require('../../asset/SUNVIKA_Logo.png')} style={s.brandLogo} resizeMode="contain" accessibilityLabel="Sunvika" /><Text className="text-sunvika-navy" style={s.brand}>PROCESS HUB</Text></View>
    <Text style={s.title}>Work moves better together.</Text><Text style={s.muted}>Sign in to manage your customer journey.</Text>
    <FormField title="Email, mobile number or employee ID" value={identifier} onChange={onIdentifierChange} disabled={busy}/>
    <FormField title="Password" value={password} onChange={onPasswordChange} secure disabled={busy}/>
    <ActionButton title="Sign in" onPress={onSubmit} disabled={busy}/>
  </ScrollView></SafeAreaView>;
}
