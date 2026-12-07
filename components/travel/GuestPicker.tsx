'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import styles from './GuestPicker.module.css';

/** One native top-layer occupancy dialog for every viewport, independent of search/hero CSS. */
export function GuestPicker({open,onClose,title,closeLabel,rtl,children}:{
  open:boolean;onClose:()=>void;title:string;closeLabel:string;rtl?:boolean;children:ReactNode;
}) {
  const dialogRef=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    if(!open)return;
    const dialog=dialogRef.current;
    if(!dialog)return;
    const trigger=document.activeElement instanceof HTMLElement?document.activeElement:null;
    const previous=document.body.style.overflow;
    if(!dialog.open)dialog.showModal();
    document.body.style.overflow='hidden';
    return ()=>{if(dialog.open)dialog.close();document.body.style.overflow=previous;trigger?.focus({preventScroll:true});};
  },[open]);
  if(!open||typeof document==='undefined')return null;
  return createPortal(
    <dialog ref={dialogRef} data-travel-guest-dialog dir={(rtl??document.documentElement.dir==='rtl')?'rtl':'ltr'} aria-label={title} className={styles.dialog}
      onCancel={e=>{e.preventDefault();onClose();}}>
      <div className={styles.heading}><strong>{title}</strong><button type="button" onClick={onClose} aria-label={closeLabel} className={styles.close}><X size={22} aria-hidden="true"/></button></div>
      <div className={styles.body}>{children}</div>
    </dialog>,document.body);
}
