'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CONSENT_CHANGED, deniedConsent, readConsent, saveConsent } from '@/lib/measurement/consent';
import { configureGoogle, setAPIEnabled, trackPage } from '@/lib/measurement/client';
import { consentCopy } from '@/lib/measurement/copy';
export function ConsentManager() {
  const pathname = usePathname() || '/';
  const locale = /^(en|de|tr|es|it|pt|ru|ar|zh)$/.test(pathname.split('/')[1]) ? pathname.split('/')[1] : 'fr';
  const t = consentCopy(locale);
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(deniedConsent());
  const [revision, setRevision] = useState(0);
  const dialog = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const update = () => { const c = readConsent(); setChoice(c); setOpen(!c.updatedAt); setRevision(n => n + 1); };
    update();
    window.addEventListener(CONSENT_CHANGED, update);
    return () => window.removeEventListener(CONSENT_CHANGED, update);
  }, []);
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
  const choose = (value: { analytics: boolean; advertising: boolean; support: boolean }) => { saveConsent(value); setOpen(false); opener.current?.focus(); };
  return <>
    <button ref={opener} type="button" onClick={() => { setChoice(readConsent()); setOpen(true); }} className="fixed bottom-3 left-3 z-[90] rounded-full border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 shadow-sm">{t.settings}</button>
    {open && <section ref={dialog} tabIndex={-1} role="dialog" aria-modal="false" aria-labelledby="privacy-choice-title" dir={locale === 'ar' ? 'rtl' : undefined} className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-h-[85vh] max-w-2xl overflow-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-2xl sm:p-6">
      <h2 id="privacy-choice-title" className="mb-2 text-lg font-semibold">{t.title}</h2>
      <p className="text-sm leading-6">{t.body}</p>
      <a className="text-sm underline" href={locale === 'fr' ? '/cookies' : ['en', 'ru', 'ar'].includes(locale) ? '/' + locale + '/cookies' : '/en/cookies'}>{t.policy}</a>
      <div className="my-4 grid gap-3 text-sm">
        {(['analytics','advertising','support'] as const).map(key => <label key={key} className="flex items-center gap-3"><input type="checkbox" checked={choice[key]} onChange={e => setChoice({ ...choice, [key]: e.target.checked })} className="h-4 w-4 accent-[#193344]"/>{t[key]}</label>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="min-h-11 rounded-lg border border-slate-500 px-4 text-sm font-semibold" onClick={() => choose({ analytics: false, advertising: false, support: false })}>{t.reject}</button>
        <button type="button" className="min-h-11 rounded-lg border border-slate-500 px-4 text-sm font-semibold" onClick={() => choose({ analytics: true, advertising: true, support: true })}>{t.accept}</button>
        <button type="button" className="min-h-11 rounded-lg bg-[#193344] px-4 text-sm font-semibold text-white" onClick={() => choose(choice)}>{t.save}</button>
      </div>
    </section>}
  </>;
}
