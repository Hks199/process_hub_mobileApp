import React, { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
type Toast = {id:number;message:string};
type ToastContextValue = {items:Toast[];show:(message:string)=>void;dismiss:(id:number)=>void};
const ToastContext=createContext<ToastContextValue>({items:[],show:()=>{},dismiss:()=>{}});
export function ToastProvider({children}:{children:ReactNode}) {
 const [items,setItems]=useState<Toast[]>([]);const next=useRef(0);const active=useRef(new Map<string,number>());const timers=useRef(new Map<number,ReturnType<typeof setTimeout>>());
 const dismiss=useCallback((id:number)=>{const timer=timers.current.get(id);if(timer)clearTimeout(timer);timers.current.delete(id);for(const [message,key] of active.current)if(key===id)active.current.delete(message);setItems(old=>old.filter(item=>item.id!==id))},[]);
 const show=useCallback((message:string)=>{const value=message.trim();if(!value||active.current.has(value))return;const id=++next.current;active.current.set(value,id);timers.current.set(id,setTimeout(()=>dismiss(id),8000));setItems(old=>[...old,{id,message:value}])},[dismiss]);
 useEffect(()=>()=>{timers.current.forEach(clearTimeout);timers.current.clear();active.current.clear()},[]);
 return <ToastContext.Provider value={{items,show,dismiss}}><View style={{flex:1}}>{children}<ToastViewport/></View></ToastContext.Provider>;
}
export function useToast(){return useContext(ToastContext).show}
export function ErrorToast({message}:{message:string}){const show=useToast();useEffect(()=>{if(message)show(message)},[message,show]);return null}
export function ToastViewport(){const {items,dismiss}=useContext(ToastContext);return <View pointerEvents="box-none" style={{position:'absolute',top:16,left:16,right:16,zIndex:9999,elevation:30,gap:8}}>{items.map(item=><View key={item.id} accessibilityRole="alert" style={{backgroundColor:'#fff',borderColor:'#fecaca',borderWidth:1,borderLeftWidth:5,borderLeftColor:'#dc2626',borderRadius:12,padding:14,flexDirection:'row',alignItems:'flex-start',gap:10,elevation:8}}><Text style={{fontWeight:'800',color:'#b91c1c',fontSize:18}}>!</Text><View style={{flex:1}}><Text style={{fontWeight:'800',color:'#7f1d1d'}}>Unable to continue</Text><Text style={{color:'#7f1d1d',marginTop:4}}>{item.message}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Dismiss notification" onPress={()=>dismiss(item.id)}><Text style={{fontSize:22,color:'#7f1d1d'}}>?</Text></Pressable></View>)}</View>}
