'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CONSENT_CHANGED, deniedConsent, readConsent, saveConsent } from '@/lib/measurement/consent';
import { configureGoogle, setAPIEnabled, trackPage } from '@/lib/measurement/client';
import styles from './ConsentManager.module.css';
import { consentCopy } from '@/lib/measurement/copy';
export function ConsentManager() {
  const pathname = usePathname() || '/';
  const locale = /^(en|de|tr|es|it|pt|ru|ar|zh)$/.test(pathname.split('/')[1]) ? pathname.split('/')[1] : 'fr';
  const t = consentCopy(locale);
  const isTravel = /\/(travel|voyages|trips|reisen|seyahat|viajes|viaggi|viagens|puteshestviya|rihlat)(\/|$)/.test(pathname);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(deniedConsent());
  const [revision, setRevision] = useState(0);
  const dialog = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const manualOpener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const update = () => { const c = readConsent(); setChoice(c); if (!c.updatedAt && !isTravel) setOpen(true); setRevision(n => n + 1); };
    const openPreferences = () => { manualOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setChoice(readConsent()); setOpen(true); };
    // Travel never opens a cookie prompt on arrival. Optional tracking still requires consent.
    if (isTravel) setOpen(false);
    update(); setReady(true);
    window.addEventListener(CONSENT_CHANGED, update);
    window.addEventListener('bosphoras:open-consent', openPreferences);
    return () => { window.removeEventListener(CONSENT_CHANGED, update); window.removeEventListener('bosphoras:open-consent', openPreferences); };
  }, [isTravel]);
  useEffect(() => {
    let active = true;
    const c = readConsent();
    configureGoogle();
    const page = () => { if (active) trackPage(pathname); };
    if (c.advertising) {
      void fetch('/api/travel/measurement', { cache: 'no-store' }).then(r => r.json()).then(result => {
        if (active) { setAPIEnabled(result.enabled === true); page(); }
      }).catch(page);
    } else page();
    if (c.support && !document.getElementById('bosphoras-crisp')) {
      const w = window as Window & { $crisp?: unknown[]; CRISP_WEBSITE_ID?: string };
      w.$crisp = []; w.CRISP_WEBSITE_ID = '0f78aef6-518a-4713-92b4-6178b0dda2fd';
      const script = document.createElement('script'); script.id = 'bosphoras-crisp'; script.async = true;
      script.src = 'https://client.crisp.chat/l.js'; document.head.appendChild(script);
    }
    return () => { active = false; };
  }, [pathname, revision]);
  useEffect(() => { if (open) dialog.current?.focus(); }, [open]);
  const choose = (value: { analytics: boolean; advertising: boolean; support: boolean }) => { saveConsent(value); setOpen(false); (manualOpener.current || opener.current)?.focus(); };
  return <>
    {!isTravel && <button ref={opener} type="button" disabled={!ready} onClick={() => { setChoice(readConsent()); setOpen(true); }} className={styles.preferences}>{t.settings}</button>}
    {open && <section ref={dialog} tabIndex={-1} role="dialog" aria-modal="false" aria-labelledby="privacy-choice-title" dir={locale === 'ar' ? 'rtl' : undefined} className={styles.panel}>
      <h2 id="privacy-choice-title" className="mb-2 text-lg font-semibold">{t.title}</h2>
      <p className="text-sm leading-6">{t.body}</p>
      <a className="text-sm underline" href={locale === 'fr' ? '/cookies' : ['en', 'ru', 'ar'].includes(locale) ? '/' + locale + '/cookies' : '/en/cookies'}>{t.policy}</a>
      <div className={styles.choices}>
        {(['analytics','advertising','support'] as const).map(key => <label key={key} className="flex items-center gap-3"><input type="checkbox" checked={choice[key]} onChange={e => setChoice({ ...choice, [key]: e.target.checked })} className="h-4 w-4 accent-[#193344]"/>{t[key]}</label>)}
      </div>
      <div className={styles.actions}>
        <button type="button" className="min-h-11 rounded-lg border border-slate-500 px-4 text-sm font-semibold" onClick={() => choose({ analytics: false, advertising: false, support: false })}>{t.reject}</button>
        <button type="button" className="min-h-11 rounded-lg border border-slate-500 px-4 text-sm font-semibold" onClick={() => choose({ analytics: true, advertising: true, support: true })}>{t.accept}</button>
        <button type="button" className="min-h-11 rounded-lg bg-[#193344] px-4 text-sm font-semibold text-white" onClick={() => choose(choice)}>{t.save}</button>
      </div>
    </section>}
  </>;
}
