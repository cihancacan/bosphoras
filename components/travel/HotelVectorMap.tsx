'use client';
import {useEffect,useRef,type MutableRefObject} from 'react';
import type {Map as LibreMap} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type {MapView} from '@/lib/travel/hotelEngineMap';

/** Native WebGL gestures; keep the existing 256px search projection by offsetting MapLibre's 512px zoom. */
export function HotelVectorMap({initialView,mapRef,onView,onReady,onFailure}:{initialView:MapView;mapRef:MutableRefObject<LibreMap|null>;onView:(v:MapView,manual:boolean)=>void;onReady:()=>void;onFailure:(reason:string)=>void}){
 const host=useRef<HTMLDivElement>(null),callbacks=useRef({onView,onReady,onFailure}),initial=useRef(initialView);
 callbacks.current={onView,onReady,onFailure};
 useEffect(()=>{
  let disposed=false,map:LibreMap|null=null,observer:ResizeObserver|null=null,loaded=false,manual=false;
  const fail=(reason:string)=>{if(!disposed&&!loaded){disposed=true;observer?.disconnect();map?.remove();mapRef.current=null;callbacks.current.onFailure(reason);}};
  const timeout=window.setTimeout(()=>fail("style-timeout"),18000);
  (async()=>{
   try{
    const {Map,AttributionControl}=await import('maplibre-gl');
    if(disposed||!host.current)return;
    const start=initial.current;
    map=new Map({container:host.current,style:process.env.NEXT_PUBLIC_HOTEL_VECTOR_STYLE||'https://tiles.openfreemap.org/styles/liberty',center:[start.lng,start.lat],zoom:start.zoom-1,minZoom:1,maxZoom:17,pitch:0,bearing:0,dragRotate:false,pitchWithRotate:false,touchPitch:false,attributionControl:false,cooperativeGestures:false,renderWorldCopies:true});
    mapRef.current=map;
    map.touchZoomRotate.disableRotation();
    map.addControl(new AttributionControl({compact:true,customAttribution:'<a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a>'}),'bottom-left');
    const read=()=>{if(!map||disposed)return;const center=map.getCenter();callbacks.current.onView({lat:center.lat,lng:((center.lng+180)%360+360)%360-180,zoom:map.getZoom()+1},manual);};
    map.on('movestart',e=>{manual=Boolean(e.originalEvent);});
    map.on('move',read);
    map.on('moveend',()=>{read();manual=false;});
    map.on('load',()=>{if(disposed)return;loaded=true;window.clearTimeout(timeout);read();callbacks.current.onReady();});
    // A failed style or unavailable WebGL gets the independent raster fallback.
    map.on('error',e=>{if(!loaded)console.warn("[Bosphoras map] Vector style or tile unavailable",e.error?.message||"map error");});
    observer=new ResizeObserver(()=>map?.resize());observer.observe(host.current);
   }catch(error){console.warn("[Bosphoras map] Vector initialization unavailable",error);fail("initialization");}
  })();
  return()=>{disposed=true;window.clearTimeout(timeout);observer?.disconnect();if(mapRef.current===map){mapRef.current=null;try{map?.remove();}catch{}};};
 // Map lifetime equals the opened map surface; viewport updates are emitted by the SDK.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 return <div ref={host} className="absolute inset-0 h-full w-full"/>;
}
