import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';

// Default to reduced motion until the device preference is known.
const ReducedMotionContext = createContext(true);

export function MotionProvider({children}:{children:ReactNode}) {
  const [reduced,setReduced]=useState(true);
  useEffect(()=>{
    let active=true, preferenceChanged=false;
    AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(active&&!preferenceChanged)setReduced(value)}).catch(()=>{});
    const subscription=AccessibilityInfo.addEventListener('reduceMotionChanged',value=>{preferenceChanged=true;setReduced(value)});
    return()=>{active=false;subscription.remove()};
  },[]);
  return <ReducedMotionContext.Provider value={reduced}>{children}</ReducedMotionContext.Provider>;
}

export const useReducedMotion = () => useContext(ReducedMotionContext);
