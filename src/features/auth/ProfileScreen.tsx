import { roleLabel } from '../../utils/format';
import React, { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { ActionButton, FormField } from '../../components/Controls';
import { styles as s } from '../../styles';

export type Session = { _id: string; userAgent?: string; createdAt: string; current: boolean };
export type ProfileData = { name: string; email: string; mobile: string; employeeId: string; role: string; jobTitle: string; department: string; location: string; contactPhone: string; bio: string; photoAvailable: boolean; createdAt?: string };
type Props = {
  profile: ProfileData | null; photo: string;
  onSave: (profile: ProfileData) => void; onChoosePhoto: () => void; onRemovePhoto: () => void; onReload: () => void;
  currentPassword: string; nextPassword: string; sessions: Session[]; busy: boolean;
  onCurrentPassword: (value: string) => void; onNextPassword: (value: string) => void;
  onChangePassword: () => void; onSignOutAll: () => void; onSignOutDevice: (session: Session) => void;
};

export function ProfileScreen({ profile, photo, onSave, onChoosePhoto, onRemovePhoto, onReload, currentPassword, nextPassword, sessions, busy, onCurrentPassword, onNextPassword, onChangePassword, onSignOutAll, onSignOutDevice }: Props) {
  const [draft, setDraft] = useState<ProfileData | null>(profile);
  useEffect(() => setDraft(profile), [profile]);
  const edit = (key: keyof ProfileData, value: string) => setDraft(old => old ? { ...old, [key]: value } : old);
  return <>
    <Text style={s.title}>My profile</Text><Text style={s.muted}>Manage your personal details and profile picture.</Text>
    {!draft ? <><Text style={s.muted}>Profile details are unavailable.</Text><ActionButton title="Load profile" onPress={onReload} secondary disabled={busy}/></> : <>
      <View style={s.card}>{photo ? <Image source={{uri:photo}} accessibilityLabel="Your profile picture" style={{width:96,height:96,borderRadius:48,marginBottom:12}}/> : <Text style={s.heading}>{draft.name.slice(0,1).toUpperCase()}</Text>}<Text style={s.muted}>JPEG, PNG or WebP, up to 2 MB.</Text><ActionButton title="Choose profile picture" onPress={onChoosePhoto} disabled={busy}/>{draft.photoAvailable && <ActionButton title="Remove picture" onPress={onRemovePhoto} secondary disabled={busy}/>}</View>
      <Text style={s.heading}>Account details</Text><View style={s.card}><Text>Email: {draft.email || 'Not provided'}</Text><Text>Sign-in mobile: {draft.mobile || 'Not provided'}</Text><Text>Employee ID: {draft.employeeId || 'Not provided'}</Text><Text>Role: {roleLabel(draft.role)}</Text>{draft.createdAt && <Text>Member since: {new Date(draft.createdAt).toLocaleDateString()}</Text>}<Text style={s.muted}>Contact an administrator to change your sign-in details or role.</Text></View>
      <Text style={s.heading}>Personal details</Text>{([['name','Full name'],['jobTitle','Job title'],['department','Department'],['location','Location'],['contactPhone','Contact number'],['bio','About me']] as const).map(([key,title]) => <FormField key={key} title={title} value={draft[key]} onChange={value=>edit(key,value)} disabled={busy}/>)}<ActionButton title="Save profile" onPress={()=>onSave(draft)} disabled={busy}/>
    </>}
    <Text style={s.heading}>Change password</Text><Text style={s.muted}>Changing your password signs you out of all sessions.</Text>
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
