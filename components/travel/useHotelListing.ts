"use client";
import {useCallback,useEffect,useRef,useState} from 'react';
import {mergeListingHotels,type ListingHotel,type ListingRates} from '@/lib/travel/hotelEngineListing';
import {setHotelMapArea,type HotelMapArea} from '@/lib/travel/hotelEngineMap';
type RatesState=Record<string,'loading'|'ready'|'unavailable'|'error'>;
export function useHotelListing(initialHotels:ListingHotel[],initialNextOffset:number|null,context:string){
 const [hotels,setHotels]=useState(initialHotels),[nextOffset,setNextOffset]=useState(initialNextOffset),[loadingPage,setLoadingPage]=useState(false),[pageError,setPageError]=useState(false),[rates,setRates]=useState<ListingRates>({}),[statuses,setStatuses]=useState<RatesState>({});
 const [areaHotels,setAreaHotels]=useState<ListingHotel[]>([]),[areaLoading,setAreaLoading]=useState(false),[areaError,setAreaError]=useState(false);
 const catalogue=useRef(initialHotels),offset=useRef(initialNextOffset),pending=useRef(false),rateStatus=useRef<RatesState>({}),rateBusy=useRef(false),priorityBusy=useRef(new Set<string>()),priorityAttempt=useRef(''),alive=useRef(true),controllers=useRef(new Set<AbortController>());
 const currentArea=useRef<AbortController|null>(null),areaCache=useRef(new Map<string,ListingHotel[]>());
 const [wanted,setWanted]=useState({ids:'',fast:false}),[priority,setPriority]=useState('');
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;controllers.current.forEach(c=>c.abort());controllers.current.clear();currentArea.current?.abort();};},[]);
 const request=useCallback(async(extra:Record<string,string>,area?:HotelMapArea,signal?:AbortSignal)=>{
  const q=new URLSearchParams(context);for(const [k,v] of Object.entries(extra))q.set(k,v);
  if(area){for(const k of ['hotelId','selectedHotelId','placeId','page','returnHotel'])q.delete(k);q.set('kind','place');q.set('name','Map');setHotelMapArea(q,area);}
  const controller=new AbortController();controllers.current.add(controller);
  const abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
  try{const r=await fetch('/api/travel/hotel-preview/page?'+q.toString(),{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('supplier');return await r.json();}finally{signal?.removeEventListener('abort',abort);controllers.current.delete(controller);}
 },[context]);
 const loadMore=useCallback(async()=>{
  if(pending.current||offset.current===null)return;
  pending.current=true;setLoadingPage(true);setPageError(false);
  try{const data=await request({offset:String(offset.current)});if(!alive.current)return;
   const merged=mergeListingHotels(catalogue.current,data.hotels);
   if(data.nextOffset!==null&&merged.length===catalogue.current.length)throw Error('supplier-repeat');
   catalogue.current=merged;offset.current=data.nextOffset;setHotels(merged);setNextOffset(data.nextOffset);
  }catch{if(alive.current)setPageError(true);}finally{pending.current=false;if(alive.current)setLoadingPage(false);}
 },[request]);
 // Fetch a small slice of the current geographic zone after a settled gesture, never the whole city.
 const loadArea=useCallback(async(area:HotelMapArea|null)=>{
  currentArea.current?.abort();
  if(!area){setAreaLoading(false);return;}
  const key=[area.lat.toFixed(3),area.lng.toFixed(3),area.radius].join(':');
  const cached=areaCache.current.get(key);
  if(cached){setAreaHotels(cached);setAreaLoading(false);setAreaError(false);return;}
  const controller=new AbortController();currentArea.current=controller;setAreaLoading(true);setAreaError(false);
  let collected:ListingHotel[]=[],next:number|null=0;
  try{
   // Three 40-hotel pages at most per visited viewport; stream each page rather than wait for all.
   for(let i=0;i<3&&next!==null;i++){
    const data=await request({offset:String(next)},area,controller.signal);
    if(controller.signal.aborted||!alive.current)return;
    const merged=mergeListingHotels(collected,data.hotels);if(collected.length&&merged.length===collected.length)break;
    collected=merged;next=data.nextOffset;setAreaHotels(collected);
   }
   if(areaCache.current.size>=12)areaCache.current.delete(areaCache.current.keys().next().value!);
   areaCache.current.set(key,collected);
  }catch{if(!controller.signal.aborted&&alive.current)setAreaError(true);}
  finally{if(!controller.signal.aborted&&alive.current)setAreaLoading(false);}
 },[request]);
 const requestRates=useCallback(async(ids:string[],fast:boolean)=>{
  for(const id of ids)rateStatus.current[id]='loading';setStatuses({...rateStatus.current});
  try{const data=await request({mode:'rates',ids:ids.join(','),...(fast?{fast:'1'}:{})});if(!alive.current)return;
   setRates(old=>({...old,...data.rates}));
   for(const id of ids)rateStatus.current[id]=data.failed.includes(id)?'error':data.rates[id]?.length?'ready':'unavailable';
  }catch{for(const id of ids)rateStatus.current[id]='error';}
  finally{if(alive.current)setStatuses({...rateStatus.current});}
 },[request]);
 // Work only on the displayed list/viewport. The next batch follows the most recent viewport.
 useEffect(()=>{
  if(rateBusy.current)return;
  const ids=wanted.ids.split(',').filter(id=>id&&!rateStatus.current[id]&&id!==priority).slice(0,12);
  if(!ids.length)return;rateBusy.current=true;
  void requestRates(ids,wanted.fast).finally(()=>{rateBusy.current=false;if(alive.current)setStatuses({...rateStatus.current});});
 },[wanted,statuses,priority,requestRates]);
 // A clicked pin gets its own small priority request, independent of the background batch.
 useEffect(()=>{
  if(!priority){priorityAttempt.current='';return;}if(priorityAttempt.current===priority||priorityBusy.current.has(priority)||rateStatus.current[priority]==='loading'||(rateStatus.current[priority]==='ready'&&rates[priority]?.some(r=>r.verified)))return;
  priorityAttempt.current=priority;
  priorityBusy.current.add(priority);void requestRates([priority],false).finally(()=>{priorityBusy.current.delete(priority);});
 // Retry once per selection, not every failed response.
 },[priority,requestRates,statuses,rates]);
 const wantRates=useCallback((ids:string[],fast:boolean)=>{const key=ids.join(',');setWanted(old=>old.ids===key&&old.fast===fast?old:{ids:key,fast});},[]);
 const retryRates=useCallback((id:string)=>{if(rateStatus.current[id]!=='loading'){delete rateStatus.current[id];setStatuses({...rateStatus.current});void requestRates([id],false);}},[requestRates]);
 return {hotels,nextOffset,loadingPage,pageError,loadMore,areaHotels,areaLoading,areaError,loadArea,rates,statuses,wantRates,setPriority,retryRates};
}
