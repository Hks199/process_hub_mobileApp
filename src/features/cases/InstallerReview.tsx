import { ErrorToast } from '../../components/Toast';
import React, { useEffect, useState } from 'react';
import { Linking, Text, TextInput, View } from 'react-native';
import { ActionButton } from '../../components/Controls';
import { styles as s } from '../../styles';

type Review = { state: string; files: { id: string; kind: string }[] };
type Api = (path: string, method?: string, body?: unknown) => Promise<any>;

export function InstallerReview({ caseId, status, customerName, api, onChanged }: { caseId: string; status: string; customerName: string; api: Api; onChanged: () => Promise<void> }) {
  const [review, setReview] = useState<Review | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [share, setShare] = useState('');
  const [remark, setRemark] = useState('');
  const eligible = ['MATERIAL_UNLOADED', 'INSTALLATION_HOLD', 'INSTALLATION_IN_PROCESS'].includes(status);
  async function load() {
    try { setReview(await api(`/cases/${caseId}/installer-review`)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load installation review'); }
  }
  useEffect(() => { void load(); }, [caseId, status]);
  async function generate(openUpload = false) {
    setBusy(true); setError('');
    try {
      const result = await api(`/cases/${caseId}/installer-link`, 'POST');
      const link = `https://processhubwebapp.vercel.app/install#${result.token}`;
      const message = `Hello, please complete the solar installation for ${customerName}. Upload the installation photos and video using this secure Sunvika Pvt. Ltd. link: ${link}`;
      const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
      setShare(url); await Linking.openURL(openUpload ? link : url);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not create link'); }
    finally { setBusy(false); }
  }
  async function openFile(id: string) {
    try { const result = await api(`/cases/${caseId}/installer-files/${id}`); await Linking.openURL(result.url); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not open file'); }
  }
  async function verify() {
    setBusy(true); setError('');
    try { await api(`/cases/${caseId}/installer-verify`, 'POST'); await onChanged(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Verification failed'); }
    finally { setBusy(false); }
  }
  async function requestChanges() {
    setBusy(true); setError('');
    try {
      if (!remark.trim()) throw new Error('Enter the changes required before returning the evidence.');
      await api(`/cases/${caseId}/installer-reject`, 'POST', { remark: remark.trim() });
      setRemark(''); setReview(null); await onChanged();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not return evidence'); }
    finally { setBusy(false); }
  }
  if (!eligible && !review) return null;
  return <View style={s.card}>
    <Text style={s.heading}>Installation team & verification</Text>
    <Text style={s.muted}>Create a secure customer-specific link and send it to the installer on WhatsApp. The link expires after seven days.</Text>
    {<ErrorToast message={error}/> }
    {eligible && !review && <ActionButton title="Generate link & open WhatsApp" disabled={busy} onPress={() => void generate()} />}
    {eligible && !review && <ActionButton title="Open installation upload myself" secondary disabled={busy} onPress={() => void generate(true)} />}
    {eligible && !review && <ActionButton title="Refresh submitted evidence" secondary disabled={busy} onPress={() => void load()} />}
    {!!share && !review && <ActionButton title="Open WhatsApp again" secondary disabled={busy} onPress={() => void Linking.openURL(share)} />}
    {!!review && <>
      <Text style={s.label}>{review.state === 'APPROVED' ? 'Installation verified' : 'Ready for your review'}</Text>
      <Text style={s.muted}>{review.files.filter(f => f.kind === 'PHOTO').length} photos · {review.files.filter(f => f.kind === 'VIDEO').length} video(s)</Text>
      {review.files.map((file, i) => <ActionButton key={file.id} title={`${file.kind === 'PHOTO' ? 'Photo' : 'Video'} ${i + 1}`} secondary onPress={() => void openFile(file.id)} />)}
      {review.state === 'SUBMITTED' && eligible && <ActionButton title="Verify & mark installation done" disabled={busy} onPress={() => void verify()} />}
      {review.state === 'SUBMITTED' && eligible && <><Text style={s.label}>Changes required</Text><TextInput style={s.input} value={remark} onChangeText={setRemark} placeholder="Explain what the installer should correct" multiline /><ActionButton title="Return evidence for correction" secondary disabled={busy} onPress={() => void requestChanges()} /></>}
    </>}
  </View>;
}
