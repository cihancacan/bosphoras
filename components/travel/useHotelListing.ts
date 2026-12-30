"use client";
import {useCallback,useEffect,useRef,useState} from 'react';
import {mergeListingHotels,type ListingHotel,type ListingRates} from '@/lib/travel/hotelEngineListing';
import {MAP_VISIBLE_HOTELS,setHotelMapArea,type HotelMapArea} from '@/lib/travel/hotelEngineMap';
import type {SupplierFacility} from '@/lib/travel/hotelEngineFacets';
type RatesState=Record<string,'loading'|'ready'|'unavailable'|'error'>;
type PageState={key:string;hotels:ListingHotel[];next:number|null;loading:boolean;error:boolean};
type AreaState={key:string;hotels:ListingHotel[];loading:boolean;error:boolean};
export function useHotelListing(initialHotels:ListingHotel[],initialNextOffset:number|null,context:string,propertyQuery='',rateQuery=''){
 const [page,setPage]=useState<PageState>({key:'',hotels:initialHotels,next:initialNextOffset,loading:false,error:false});
 const pageRef=useRef(page),pageAbort=useRef<AbortController|null>(null);
 const [area,setArea]=useState<AreaState>({key:'',hotels:[],loading:false,error:false});
 const currentArea=useRef<AbortController|null>(null),areaCache=useRef(new Map<string,ListingHotel[]>());
 const [facilities,setFacilities]=useState<SupplierFacility[]>([]),[facetsLoading,setFacetsLoading]=useState(true),[facetsError,setFacetsError]=useState(false);
 const alive=useRef(true),controllers=useRef(new Set<AbortController>());
 const [rateState,setRateState]=useState<{key:string;rates:ListingRates;statuses:RatesState}>({key:rateQuery,rates:{},statuses:{}});
 const rateRef=useRef(rateState),rateBusy=useRef<AbortController|null>(null),priorityBusy=useRef<AbortController|null>(null),priorityAttempt=useRef('');
 const [wanted,setWanted]=useState({ids:'',fast:false}),[priority,setPriority]=useState('');
 const propertyKey=useRef(propertyQuery),rateKey=useRef(rateQuery);
 propertyKey.current=propertyQuery;rateKey.current=rateQuery;
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;controllers.current.forEach(c=>c.abort());controllers.current.clear();};},[]);
 const request=useCallback(async(extra:Record<string,string>,area?:HotelMapArea,signal?:AbortSignal,query='')=>{
  const q=new URLSearchParams(context);
  for(const [k,v] of new URLSearchParams(query))q.set(k,v);
  for(const [k,v] of Object.entries(extra))q.set(k,v);
  if(area){for(const k of ['hotelId','selectedHotelId','placeId','page','returnHotel'])q.delete(k);q.set('kind','place');q.set('name','Map');setHotelMapArea(q,area);}
  const controller=new AbortController();controllers.current.add(controller);
  const abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
  try{const r=await fetch('/api/travel/hotel-preview/page?'+q.toString(),{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('supplier');return await r.json();}finally{signal?.removeEventListener('abort',abort);controllers.current.delete(controller);}
 },[context]);
 const loadFacets=useCallback(async()=>{
  setFacetsLoading(true);setFacetsError(false);
  try{const data=await request({mode:'facets'});if(alive.current)setFacilities(data.facilities||[]);}
  catch{if(alive.current)setFacetsError(true);}
  finally{if(alive.current)setFacetsLoading(false);}
 },[request]);
 useEffect(()=>{void loadFacets();},[loadFacets]);
 const publishPage=(v:PageState)=>{pageRef.current=v;setPage(v);};
 const loadPage=useCallback(async(first=false)=>{
  const prev=pageRef.current,key=propertyQuery;
  if(!first&&(prev.key!==key||prev.loading||prev.next===null))return;
  pageAbort.current?.abort();const controller=new AbortController();pageAbort.current=controller;
  const offset=first?0:prev.next!;
  publishPage({key,hotels:first?[]:prev.hotels,next:offset,loading:true,error:false});
  try{
   const data=await request({offset:String(offset)},undefined,controller.signal,key);
   if(controller.signal.aborted||!alive.current||propertyKey.current!==key)return;
   const merged=mergeListingHotels(first?[]:prev.hotels,data.hotels);
   if(!first&&data.nextOffset!==null&&merged.length===prev.hotels.length)throw Error('supplier-repeat');
   publishPage({key,hotels:merged,next:data.nextOffset,loading:false,error:false});
  }catch{if(!controller.signal.aborted&&alive.current&&propertyKey.current===key)publishPage({key,hotels:first?[]:prev.hotels,next:offset,loading:false,error:true});}
 },[propertyQuery,request]);
 useEffect(()=>{
  pageAbort.current?.abort();
  if(!propertyQuery){publishPage({key:'',hotels:initialHotels,next:initialNextOffset,loading:false,error:false});return;}
  publishPage({key:propertyQuery,hotels:[],next:0,loading:true,error:false});
  const timer=setTimeout(()=>void loadPage(true),260);
  return()=>{clearTimeout(timer);pageAbort.current?.abort();};
 },[propertyQuery,loadPage,initialHotels,initialNextOffset]);
 const loadMore=useCallback(()=>loadPage(pageRef.current.next===0&&pageRef.current.hotels.length===0),[loadPage]);
 const loadArea=useCallback(async(view:HotelMapArea|null)=>{
  currentArea.current?.abort();
  const key=propertyQuery;
  if(!view){setArea({key,hotels:[],loading:false,error:false});return;}
  const cacheKey=[key,view.lat.toFixed(3),view.lng.toFixed(3),view.radius].join(':');
  const cached=areaCache.current.get(cacheKey);
  if(cached){setArea({key,hotels:cached,loading:false,error:false});return;}
  const controller=new AbortController();currentArea.current=controller;setArea(prev=>({key,hotels:prev.key===key?prev.hotels:[],loading:true,error:false}));
  let collected:ListingHotel[]=[],next:number|null=0;
  try{
   // Keep the 50-marker cap; only fetch a bounded set of catalogue pages for the current zone.
   for(let i=0;i<3&&next!==null&&collected.length<MAP_VISIBLE_HOTELS;i++){
    const data=await request({offset:String(next)},view,controller.signal,key);
    if(controller.signal.aborted||!alive.current||propertyKey.current!==key)return;
    const merged=mergeListingHotels(collected,data.hotels);if(collected.length&&merged.length===collected.length)break;
    collected=merged;next=data.nextOffset;
   }
   if(areaCache.current.size>=12)areaCache.current.delete(areaCache.current.keys().next().value!);
   areaCache.current.set(cacheKey,collected);
   if(!controller.signal.aborted&&alive.current&&propertyKey.current===key)setArea({key,hotels:collected,loading:false,error:false});
  }catch{if(!controller.signal.aborted&&alive.current&&propertyKey.current===key)setArea(prev=>({key,hotels:collected.length?collected:prev.hotels,loading:false,error:true}));}
 },[request,propertyQuery]);
 // A changed rate condition invalidates previous quotes and cancels unfinished work.
 useEffect(()=>{
  rateBusy.current?.abort();priorityBusy.current?.abort();rateBusy.current=null;priorityBusy.current=null;priorityAttempt.current='';
  rateRef.current={key:rateQuery,rates:{},statuses:{}};setRateState(rateRef.current);
 },[rateQuery]);
 const requestRates=useCallback(async(ids:string[],fast:boolean,controller:AbortController)=>{
  const key=rateQuery;
  if(rateRef.current.key!==key||rateKey.current!==key)return;
  const publish=(rates:ListingRates,statuses:RatesState)=>{if(!controller.signal.aborted&&alive.current&&rateKey.current===key){rateRef.current={key,rates,statuses};setRateState(rateRef.current);}};
  publish(rateRef.current.rates,{...rateRef.current.statuses,...Object.fromEntries(ids.map(id=>[id,'loading' as const]))});
  try{const data=await request({mode:'rates',ids:ids.join(','),...(fast?{fast:'1'}:{})},undefined,controller.signal,key);if(controller.signal.aborted||!alive.current||rateKey.current!==key)return;
   const statuses={...rateRef.current.statuses};for(const id of ids)statuses[id]=data.failed.includes(id)?'error':data.rates[id]?.length?'ready':'unavailable';
   publish({...rateRef.current.rates,...data.rates},statuses);
  }catch{if(!controller.signal.aborted&&rateKey.current===key)publish(rateRef.current.rates,{...rateRef.current.statuses,...Object.fromEntries(ids.map(id=>[id,'error' as const]))});}
 },[request,rateQuery]);
 useEffect(()=>{
  if(rateBusy.current||rateRef.current.key!==rateQuery)return;
  const ids=wanted.ids.split(',').filter(id=>id&&!rateRef.current.statuses[id]&&id!==priority).slice(0,12);
  if(!ids.length)return;const controller=new AbortController();rateBusy.current=controller;
  void requestRates(ids,wanted.fast,controller).finally(()=>{if(rateBusy.current===controller){rateBusy.current=null;if(alive.current&&rateKey.current===rateQuery)setRateState({...rateRef.current});}});
 },[wanted,rateState,priority,requestRates,rateQuery]);
 useEffect(()=>{
  if(!priority){priorityAttempt.current='';return;}
  if(priorityAttempt.current===priority||priorityBusy.current||rateRef.current.key!==rateQuery||rateRef.current.statuses[priority]==='loading'||(rateRef.current.statuses[priority]==='ready'&&rateRef.current.rates[priority]?.some(r=>r.verified)))return;
  priorityAttempt.current=priority;const controller=new AbortController();priorityBusy.current=controller;
  void requestRates([priority],false,controller).finally(()=>{if(priorityBusy.current===controller){priorityBusy.current=null;if(alive.current&&rateKey.current===rateQuery)setRateState({...rateRef.current});}});
 },[priority,requestRates,rateState,rateQuery]);
 const wantRates=useCallback((ids:string[],fast:boolean)=>{const key=ids.join(',');setWanted(old=>old.ids===key&&old.fast===fast?old:{ids:key,fast});},[]);
 const retryRates=useCallback((id:string)=>{if(rateRef.current.statuses[id]!=='loading'&&!priorityBusy.current){const controller=new AbortController();priorityBusy.current=controller;void requestRates([id],false,controller).finally(()=>{if(priorityBusy.current===controller)priorityBusy.current=null;});}},[requestRates]);
 return {hotels:page.key===propertyQuery?page.hotels:[],nextOffset:page.key===propertyQuery?page.next:0,loadingPage:page.key!==propertyQuery||page.loading,pageError:page.key===propertyQuery&&page.error,loadMore,areaHotels:area.key===propertyQuery?area.hotels:[],areaLoading:area.key!==propertyQuery||area.loading,areaError:area.key===propertyQuery&&area.error,loadArea,rates:rateState.key===rateQuery?rateState.rates:{},statuses:rateState.key===rateQuery?rateState.statuses:{},wantRates,setPriority,retryRates,facilities,facetsLoading,facetsError,loadFacets};
}
