'use client';
import {useEffect,useState} from 'react';
type Sample={viewport:string;overflow:number;ttfb:number|null;fcp:number|null;lcp:number|null;cls:number|null;loaded:number;loading:number;error:number;missing:number;firstRates:number|null};
const initial:Sample={viewport:'—',overflow:0,ttfb:null,fcp:null,lcp:null,cls:null,loaded:0,loading:0,error:0,missing:0,firstRates:null};
/** Manual Preview QA only. Nothing is sent, persisted, or associated with a guest or search. */
export function HotelPreviewDiagnostics(){
 const [sample,setSample]=useState(initial);
 useEffect(()=>{
  let lcp:number|null=null,cls:number|null=null,firstRates:number|null=null;
  let session=0,sessionStart=0,lastShift=0;
  const observers:PerformanceObserver[]=[];
  const observe=(type:string,fn:(entries:PerformanceEntry[])=>void)=>{
   if(typeof PerformanceObserver==='undefined'||!PerformanceObserver.supportedEntryTypes?.includes(type))return;
   try{const ob=new PerformanceObserver(list=>fn(list.getEntries()));ob.observe({type,buffered:true});observers.push(ob);}catch{}
  };
  observe('largest-contentful-paint',entries=>{for(const e of entries)lcp=e.startTime;});
  observe('layout-shift',entries=>{for(const e of entries){const shift=e as PerformanceEntry&{value:number;hadRecentInput:boolean};if(shift.hadRecentInput)continue;if(!lastShift||e.startTime-lastShift>1000||e.startTime-sessionStart>5000){session=0;sessionStart=e.startTime;}session+=shift.value;lastShift=e.startTime;cls=Math.max(cls??0,session);}});
  function collect(){
   const nav=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
   const fcp=performance.getEntriesByName('first-contentful-paint','paint')[0];
   const nodes=Array.from(document.querySelectorAll('[data-hotel-photo-state]'));
   const count=(state:string)=>nodes.filter(n=>n.getAttribute('data-hotel-photo-state')===state).length;
   if(firstRates===null&&document.querySelector('[data-hotel-rates-settled]'))firstRates=performance.now();
   setSample({viewport:window.innerWidth+' × '+window.innerHeight,overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),ttfb:nav?.responseStart??null,fcp:fcp?.startTime??null,lcp,cls,loaded:count('loaded'),loading:count('loading'),error:count('error'),missing:count('missing'),firstRates});
  }
  collect();const timer=window.setInterval(collect,1000);
  return()=>{window.clearInterval(timer);observers.forEach(o=>o.disconnect());};
 },[]);
 const ms=(n:number|null)=>n===null?'—':Math.round(n)+' ms';
 return <details className="my-4 rounded-lg border bg-white p-3 text-xs" lang="fr"><summary className="cursor-pointer font-semibold">Diagnostic Preview local (aucun envoi)</summary><dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{[['Écran',sample.viewport],['Débordement horizontal',sample.overflow+' px'],['TTFB',ms(sample.ttfb)],['FCP',ms(sample.fcp)],['LCP observé',ms(sample.lcp)],['CLS observé',sample.cls===null?'—':sample.cls.toFixed(3)],['Tarifs : fin de rendu observée',ms(sample.firstRates)],['Photos chargées',sample.loaded],['Photos en attente',sample.loading],['Photos en erreur',sample.error],['Photos absentes',sample.missing]].map(([k,v])=><div key={k} className="min-w-0"><dt className="text-[#576b77]">{k}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>)}</dl><p className="mt-2 text-[#576b77]">Mesures provisoires du navigateur, non certifiées. La fin de rendu est observée à une seconde près, même sans offre. Les images en attente peuvent être chargées à la demande. INP non mesuré.</p></details>;
}

