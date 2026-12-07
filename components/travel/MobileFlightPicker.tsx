'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import s from './TravelCollectionPresentation.module.css';

export function useMobileFlightPicker() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)');
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return mobile;
}

export function MobileFlightPicker({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    if (!dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { if (dialog.open) dialog.close(); document.body.style.overflow = previous; };
  }, [open]);
  if (!open || typeof document === 'undefined') return null;
  const rtl = document.querySelector('[data-travel-chrome][dir="rtl"]') !== null;
  return createPortal(<dialog ref={ref} dir={rtl?'rtl':'ltr'} className={s.mobileFlightDialog} aria-label={title}
    onCancel={event => {event.preventDefault(); onClose();}}>
    <div className={s.mobileFlightDialogHeading}><strong>{title}</strong>
      <button type="button" className={s.mobilePickerClose} aria-label={title} onClick={onClose}><X size={22} aria-hidden="true"/></button>
    </div>
    <div className={s.mobileFlightDialogBody}>{children}</div>
  </dialog>, document.body);
}
