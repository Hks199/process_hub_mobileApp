import React from 'react';
import { Text, View } from 'react-native';
import { ActionButton } from '../../components/Controls';
import { styles as s } from '../../styles';

export type Notification = { id: string; caseId: string; message: string; createdAt: string; read: boolean; kind?:'query'; queryId?:string };

type Props = {
  notifications: Notification[];
  hasMore: boolean;
  busy: boolean;
  onRefresh: () => void;
  onOpen: (notification: Notification) => void;
};

export function NotificationsScreen({ notifications, hasMore, busy, onRefresh, onOpen }: Props) {
  return <>
    <Text style={s.title}>Notifications</Text>
    <Text style={s.muted}>Recent updates for cases available to your role.</Text>
    {hasMore && <Text style={s.muted}>Showing up to 100 notifications, with unread items first.</Text>}
    <ActionButton title="Refresh" onPress={onRefresh} secondary disabled={busy} />
    {notifications.length === 0 ? <Text style={s.empty}>No notifications available.</Text> : notifications.map(notification => <View style={[s.card, notification.read ? {backgroundColor:'#f6f7f9',borderColor:'#e1e7f0'} : {backgroundColor:'#eaf3ff',borderColor:'#94bff1',borderLeftWidth:4,borderLeftColor:'#2563a8'}]} key={notification.id}>
      <Text style={s.cardTitle}>{['Case status: bank loan done', 'Case status: online bank loan form filled'].includes(notification.message) ? 'Case status: bank loan online done' : notification.message}</Text>
      <Text style={s.muted}>{new Date(notification.createdAt).toLocaleString()} / {notification.read ? 'Read' : 'Unread'}</Text>
      <ActionButton title={notification.kind==='query'?'Open query':'Open case'} onPress={() => onOpen(notification)} secondary disabled={busy} />
    </View>)}
  </>;
}
