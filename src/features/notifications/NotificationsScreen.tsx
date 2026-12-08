import React from 'react';
import { Text, View } from 'react-native';
import { ActionButton } from '../../components/Controls';
import { styles as s } from '../../styles';

export type Notification = { id: string; caseId: string; message: string; createdAt: string; read: boolean };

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
    {hasMore && <Text style={s.muted}>Showing the 100 most recent notifications. Older items are not available in this feed.</Text>}
    <ActionButton title="Refresh" onPress={onRefresh} secondary disabled={busy} />
    {notifications.length === 0 ? <Text style={s.empty}>No notifications available.</Text> : notifications.map(notification => <View style={s.card} key={notification.id}>
      <Text style={s.cardTitle}>{notification.message === 'Case status: bank loan done' ? 'Case status: online bank loan form filled' : notification.message}</Text>
      <Text style={s.muted}>{new Date(notification.createdAt).toLocaleString()} / {notification.read ? 'Read' : 'Unread'}</Text>
      <ActionButton title="Open case" onPress={() => onOpen(notification)} secondary disabled={busy} />
    </View>)}
  </>;
}
