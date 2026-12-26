'use client';
import {useEffect,useRef,useState} from 'react';
import styles from './HotelDetailLayout.module.css';
export function HotelDetailNav({label,items}:{label:string;items:{href:string;label:string}[]}){
 const ref=useRef<HTMLElement>(null),[current,setCurrent]=useState('');
 useEffect(()=>{
  const nav=ref.current,article=nav?.closest('article'),summary=document.querySelector<HTMLElement>('[data-hotel-stay-summary]');
  if(!nav||!article)return;
  function update(){
   const sticky=summary&&getComputedStyle(summary).position==='sticky'?summary.offsetHeight+parseFloat(getComputedStyle(summary).top||'0'):Math.ceil(document.querySelector('[data-travel-chrome=top]')?.getBoundingClientRect().height||66);
   article?.style.setProperty('--detail-top',sticky+'px');article?.style.setProperty('--detail-offset',(sticky+(nav?.offsetHeight||0)+20)+'px');
  }
  update();const observer=new ResizeObserver(update);observer.observe(nav);if(summary)observer.observe(summary);
  summary?.addEventListener('toggle',update,true);window.addEventListener('resize',update);
  return()=>{observer.disconnect();summary?.removeEventListener('toggle',update,true);window.removeEventListener('resize',update);};
 },[]);
 return <nav ref={ref} aria-label={label} className={styles.detailNav}>{items.map(item=><a key={item.href} aria-current={current===item.href?'location':undefined} href={item.href} onClick={()=>{if(!item.href.startsWith('#'))return;setCurrent(item.href);const el=document.getElementById(item.href.slice(1));if(el instanceof HTMLDetailsElement)el.open=true;}}>{item.label}</a>)}</nav>;
}
