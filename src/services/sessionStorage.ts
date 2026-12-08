import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const key = 'process_hub_session';
let pending: Promise<unknown> = Promise.resolve();
function serial<T>(operation: () => Promise<T>): Promise<T> {
  const result = pending.catch(() => undefined).then(operation);
  pending = result;
  return result;
}
export function readSessionToken(): Promise<string | null> {
  return serial(() => Platform.OS === 'web' ? Promise.resolve(null) : SecureStore.getItemAsync(key));
}
export function saveSessionToken(token: string): Promise<void> {
  return serial(() => Platform.OS === 'web' ? Promise.resolve() : SecureStore.setItemAsync(key, token));
}
export function clearSessionToken(): Promise<void> {
  return serial(() => Platform.OS === 'web' ? Promise.resolve() : SecureStore.deleteItemAsync(key));
}
