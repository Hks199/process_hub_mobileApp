import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { styles as s } from '../../styles';
import { ActionButton } from '../../components/Controls';

type Row = { row: number; name: string; email: string; role: string; userId: string; errors: string[] };
type Preview = { sha256: string; rows: Row[] };
type Result = { created: number; results: { row: number; status: string; errors: string[] }[] };
type Props = { busy: boolean; run: (fn: () => Promise<void>) => Promise<void>; send: <T>(path: string, method: string, body: Blob, contentType: string, extra?: Record<string,string>) => Promise<T>; onCreated: () => Promise<void>; ensureSession: () => void; removeCopy: (uri: string) => void };
const xlsx = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function BulkAccounts({ busy, run, send, onCreated, ensureSession, removeCopy }: Props) {
  const [workbook, setWorkbook] = useState<Blob | null>(null), [name, setName] = useState(''), [preview, setPreview] = useState<Preview | null>(null), [result, setResult] = useState<Result | null>(null);
  const ready = preview?.rows.filter(row => !row.errors.length).length || 0;
  const create = () => void run(async () => {
    if (!workbook || !preview) return;
    const outcome = await send<Result>('/users/bulk-create', 'POST', workbook, xlsx, { 'x-workbook-sha256': preview.sha256 });
    setResult(outcome); setPreview(null); setWorkbook(null); setName(''); await onCreated();
  });
  return <View style={s.card}><Text style={s.teamKicker}>SAVE TIME</Text><Text style={s.teamCardHeading}>Bulk create CP &amp; RM accounts</Text><Text style={s.muted}>Download the blank Excel template from Team access on the web app. Fill in name, email, role (CP or RM), user ID and temporary password. Mobile is optional. Up to 100 rows.</Text><Text style={s.muted}>Keep the workbook private. Aadhaar, PAN and documents can be added to each account later.</Text>
    <ActionButton title="Choose and preview workbook" disabled={busy} secondary onPress={() => void run(async () => {
      const picked = await DocumentPicker.getDocumentAsync({ type: xlsx, copyToCacheDirectory: true }); ensureSession();
      if (picked.canceled || !picked.assets[0]) return;
      setWorkbook(null); setPreview(null); setResult(null); const file = picked.assets[0];
      try { if (file.size && file.size > 2 * 1024 * 1024) throw new Error('Workbook must be no larger than 2 MB'); const data = await (await fetch(file.uri)).blob(); ensureSession(); if (data.size > 2 * 1024 * 1024) throw new Error('Workbook must be no larger than 2 MB'); const response = await send<Preview>('/users/bulk-preview', 'POST', data, xlsx); setWorkbook(data); setName(file.name); setPreview(response); } finally { removeCopy(file.uri); }
    })}/>
    {!!name && <Text style={s.muted}>Selected: {name}</Text>}
    {preview && <><Text style={s.cardTitle}>{ready} ready · {preview.rows.length - ready} need attention</Text>{preview.rows.map(row => <View key={row.row} style={s.docCard}><Text style={s.cardTitle}>Row {row.row}: {row.name || 'Missing name'}</Text><Text style={s.muted}>{row.role} · {row.userId} · {row.email}</Text><Text style={s.muted}>{row.errors.length ? row.errors.join('; ') : 'Ready'}</Text></View>)}<ActionButton title={`Create ${ready} account${ready === 1 ? '' : 's'}`} disabled={busy || !ready} onPress={() => Alert.alert('Create accounts', `Create ${ready} ready account(s)? Rows with errors will be skipped.`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Create', onPress: create }])}/><ActionButton title="Close preview" secondary disabled={busy} onPress={() => { setPreview(null); setWorkbook(null); setName(''); }}/></>}
    {result && <View><Text style={s.cardTitle}>{result.created} accounts created</Text><Text style={s.muted}>{result.results.length - result.created} rows skipped or failed.</Text>{result.results.filter(row => row.status !== 'CREATED').map(row => <Text key={row.row} style={s.muted}>Row {row.row}: {row.errors.join('; ')}</Text>)}</View>}
  </View>;
}
