"use client";
import {useCallback,useEffect,useRef,useState} from 'react';
import {mergeListingHotels,type ListingHotel,type ListingRates} from '@/lib/travel/hotelEngineListing';
type RatesState=Record<string,'loading'|'ready'|'unavailable'|'error'>;
export function useHotelListing(initialHotels:ListingHotel[],initialNextOffset:number|null,context:string){
 const [hotels,setHotels]=useState(initialHotels),[nextOffset,setNextOffset]=useState(initialNextOffset),[loadingPage,setLoadingPage]=useState(false),[pageError,setPageError]=useState(false),[rates,setRates]=useState<ListingRates>({}),[statuses,setStatuses]=useState<RatesState>({});
 const catalogue=useRef(initialHotels),offset=useRef(initialNextOffset),pending=useRef(false),rateStatus=useRef<RatesState>({}),rateBusy=useRef(false),alive=useRef(true),controllers=useRef(new Set<AbortController>());
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;controllers.current.forEach(c=>c.abort());controllers.current.clear();};},[]);
 const request=useCallback(async(extra:Record<string,string>)=>{
  const q=new URLSearchParams(context);for(const [k,v] of Object.entries(extra))q.set(k,v);
  const controller=new AbortController();controllers.current.add(controller);
  try{const r=await fetch('/api/travel/hotel-preview/page?'+q.toString(),{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('supplier');return await r.json();}finally{controllers.current.delete(controller);}
 },[context]);
 const loadMore=useCallback(async()=>{
  if(pending.current||offset.current===null)return;
  pending.current=true;setLoadingPage(true);setPageError(false);
  try{
   const data=await request({offset:String(offset.current)});
   if(!alive.current)return;
   const merged=mergeListingHotels(catalogue.current,data.hotels);
   if(data.nextOffset!==null&&merged.length===catalogue.current.length)throw Error('supplier-repeat');
   catalogue.current=merged;offset.current=data.nextOffset;setHotels(merged);setNextOffset(data.nextOffset);
  }catch{if(alive.current)setPageError(true);}finally{pending.current=false;if(alive.current)setLoadingPage(false);}
 },[request]);
 // Catalogue and price queues are independent: all hotel locations can be drawn while rates arrive.
 useEffect(()=>{
  if(rateBusy.current)return;
  const ids=hotels.filter(h=>!rateStatus.current[h.id]).slice(0,40).map(h=>h.id);
  if(!ids.length)return;
  rateBusy.current=true;for(const id of ids)rateStatus.current[id]='loading';setStatuses({...rateStatus.current});
  void request({mode:'rates',ids:ids.join(',')}).then(data=>{
   if(!alive.current)return;
   setRates(old=>({...old,...data.rates}));
   for(const id of ids)rateStatus.current[id]=data.failed.includes(id)?'error':data.rates[id]?.length?'ready':'unavailable';
  }).catch(()=>{for(const id of ids)rateStatus.current[id]='error';}).finally(()=>{
   rateBusy.current=false;if(alive.current)setStatuses({...rateStatus.current});
  });
 },[hotels,statuses,request]);
 const retryRates=useCallback((id:string)=>{if(rateStatus.current[id]==='error'||rateStatus.current[id]==='unavailable'){delete rateStatus.current[id];setStatuses({...rateStatus.current});}},[]);
 return {hotels,nextOffset,loadingPage,pageError,loadMore,rates,statuses,retryRates};
}
