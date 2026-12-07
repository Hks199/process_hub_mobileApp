import React from 'react';
import { Text, View } from 'react-native';
import { ActionButton, FormField } from '../../components/Controls';
import { styles as s } from '../../styles';

export type Session = { _id: string; userAgent?: string; createdAt: string; current: boolean };
type Props = {
  currentPassword: string; nextPassword: string; sessions: Session[]; busy: boolean;
  onCurrentPassword: (value: string) => void; onNextPassword: (value: string) => void;
  onChangePassword: () => void; onSignOutAll: () => void; onSignOutDevice: (session: Session) => void;
};

export function ProfileScreen({ currentPassword, nextPassword, sessions, busy, onCurrentPassword, onNextPassword, onChangePassword, onSignOutAll, onSignOutDevice }: Props) {
  return <>
    <Text style={s.title}>Profile</Text><Text style={s.muted}>Changing your password signs you out of all sessions.</Text>
    <FormField title="Current password" value={currentPassword} onChange={onCurrentPassword} secure disabled={busy}/>
    <FormField title="New password" value={nextPassword} onChange={onNextPassword} secure disabled={busy}/>
    <ActionButton title="Change password" onPress={onChangePassword} disabled={busy}/>
    <Text style={s.heading}>Signed-in devices</Text><ActionButton title="Sign out all devices" onPress={onSignOutAll} secondary disabled={busy}/>
    {sessions.map(session => <View style={s.card} key={session._id}>
      <Text style={s.cardTitle}>{session.current ? 'This device' : 'Other device'}</Text>
      <Text style={s.muted}>{session.userAgent || 'Unknown device'} / {new Date(session.createdAt).toLocaleString()}</Text>
      <ActionButton title="Sign out device" onPress={() => onSignOutDevice(session)} secondary disabled={busy}/>
    </View>)}
  </>;
}
