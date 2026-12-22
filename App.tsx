import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProcessHubApp } from './src/app/ProcessHubApp';
import { MotionProvider } from './src/components/Motion';
import { ToastProvider } from './src/components/Toast';
import './global.css';

export default function App() {
  return <SafeAreaProvider><MotionProvider><ToastProvider><ProcessHubApp /></ToastProvider></MotionProvider></SafeAreaProvider>;
}
