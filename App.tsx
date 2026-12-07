import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProcessHubApp } from './src/app/ProcessHubApp';
import './global.css';

export default function App() {
  return <SafeAreaProvider><ProcessHubApp /></SafeAreaProvider>;
}
