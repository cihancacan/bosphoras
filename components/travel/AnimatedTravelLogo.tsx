'use client';
import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import styles from './AnimatedTravelLogo.module.css';
import { TravelMarketCode } from './TravelMarketIdentity';

type Motion='idle'|'arrival'|'rest'|'search';
export function AnimatedTravelLogo({className=''}:{className?:string}){
 const [motion,setMotion]=useState<Motion>('idle');
 const [layersReady,setLayersReady]=useState(0);
 const loaded=useRef(new Set<string>());
 const introPlayed=useRef(false);
 const lastRestStart=useRef<number|null>(null);
 function ready(name:string){if(loaded.current.has(name))return;loaded.current.add(name);setLayersReady(loaded.current.size);}
 // Retain the already deployed combined PNG until both source layers have loaded.
 useEffect(()=>{
  if(layersReady!==2||introPlayed.current)return;
  introPlayed.current=true;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  setMotion('arrival');
 },[layersReady]);
 useEffect(()=>{
  let timer:number|undefined;
  const start=()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;setMotion('search');window.clearTimeout(timer);timer=window.setTimeout(()=>setMotion('idle'),12500);};
  const end=()=>{window.clearTimeout(timer);lastRestStart.current=null;setMotion('idle');};
  window.addEventListener('bosphoras:travel-search-start',start);
  window.addEventListener('bosphoras:travel-search-end',end);
  const restore=(event:PageTransitionEvent)=>{if(event.persisted)end();};
  window.addEventListener('pageshow',restore);
  return()=>{window.removeEventListener('bosphoras:travel-search-start',start);window.removeEventListener('bosphoras:travel-search-end',end);window.removeEventListener('pageshow',restore);window.clearTimeout(timer);};
 },[]);
 // Same finite flight on hover and at rest, with a seven-second start-to-start cadence.
 useEffect(()=>{
  if(layersReady!==2)return;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const changed=()=>{if(media.matches)setMotion('idle');};
  media.addEventListener('change',changed);
  return()=>media.removeEventListener('change',changed);
 },[layersReady]);
 useEffect(()=>{
  if(motion==='rest')lastRestStart.current=performance.now();
  if(motion!=='idle'||layersReady!==2)return;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer:number|undefined;
  const schedule=()=>{
   window.clearTimeout(timer);
   if(media.matches||document.visibilityState!=='visible')return;
   const delay=lastRestStart.current===null?7000:Math.max(0,7000-(performance.now()-lastRestStart.current));
   timer=window.setTimeout(()=>{if(!media.matches&&document.visibilityState==='visible')setMotion(previous=>previous==='idle'?'rest':previous);},delay);
  };
  schedule();
  document.addEventListener('visibilitychange',schedule);
  media.addEventListener('change',schedule);
  return()=>{window.clearTimeout(timer);document.removeEventListener('visibilitychange',schedule);media.removeEventListener('change',schedule);};
 },[motion,layersReady]);
 return <span className={styles.logo+' '+className} data-motion={motion} data-ready={layersReady===2?'true':'false'}
  onMouseEnter={()=>{if(layersReady===2&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)setMotion(previous=>previous==='idle'?'rest':previous);}}>
   <Image className={styles.fallback} src="/images/brand/logo-bosphoras-travel.png" width={452} height={78} alt="" unoptimized priority/>
   <span className={styles.mask} aria-hidden="true" onAnimationEnd={e=>{if(e.target===e.currentTarget&&(motion==='arrival'||motion==='rest'))setMotion('idle');}}>
    <Image className={styles.restMask} src="/images/brand/logo-bosphoras-mask-layer.png" width={327} height={147} alt="" unoptimized priority onLoad={()=>ready('mask')}/>
    <span className={styles.leftWing}><Image src="/images/brand/logo-bosphoras-mask-layer.png" width={327} height={147} alt="" unoptimized/></span>
    <span className={styles.rightWing}><Image src="/images/brand/logo-bosphoras-mask-layer.png" width={327} height={147} alt="" unoptimized/></span>
   </span>
   <Image className={styles.wordmark} src="/images/brand/logo-bosphoras-text-layer.png" width={886} height={179} alt="" unoptimized priority onLoad={()=>ready('text')}/>
   <TravelMarketCode/>
 </span>;
}
