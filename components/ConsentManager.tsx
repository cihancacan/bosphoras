'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CONSENT_CHANGED, deniedConsent, readConsent, saveConsent } from '@/lib/measurement/consent';
import { configureGoogle, setAPIEnabled, trackPage } from '@/lib/measurement/client';
import styles from './ConsentManager.module.css';
import { consentCopy } from '@/lib/measurement/copy';
const cookieNotice: Record<string, [string, string, string, string]> = {
  fr: ['Bonjour, bienvenue chez Bosphoras !', 'Nous utilisons des cookies pour améliorer votre expérience et vous proposer le chat d’assistance.', 'Détails', 'Accepter'],
  en: ['Hello, welcome to Bosphoras!', 'We use cookies to improve your experience and offer live support chat.', 'Details', 'Accept'],
  de: ['Hallo, willkommen bei Bosphoras!', 'Wir nutzen Cookies, um Ihr Erlebnis zu verbessern und einen Support-Chat anzubieten.', 'Details', 'Akzeptieren'],
  tr: ['Merhaba, Bosphoras’a hoş geldiniz!', 'Deneyiminizi iyileştirmek ve canlı destek sunmak için çerezler kullanıyoruz.', 'Ayrıntılar', 'Kabul et'],
  es: ['¡Hola, te damos la bienvenida a Bosphoras!', 'Usamos cookies para mejorar tu experiencia y ofrecerte asistencia por chat.', 'Detalles', 'Aceptar'],
  it: ['Ciao, benvenuto su Bosphoras!', 'Usiamo i cookie per migliorare la tua esperienza e offrirti assistenza in chat.', 'Dettagli', 'Accetta'],
  pt: ['Olá, damos-lhe as boas-vindas à Bosphoras!', 'Usamos cookies para melhorar a sua experiência e oferecer apoio por chat.', 'Detalhes', 'Aceitar'],
  ru: ['Здравствуйте! Добро пожаловать в Bosphoras!', 'Мы используем cookie для улучшения сервиса и поддержки в чате.', 'Подробнее', 'Принять'],
  ar: ['مرحبًا بك في Bosphoras!', 'نستخدم ملفات الارتباط لتحسين تجربتك وتقديم الدعم عبر الدردشة.', 'التفاصيل', 'قبول'],
  zh: ['您好，欢迎来到 Bosphoras！', '我们使用 Cookie 改善您的体验，并提供在线客服。', '详情', '接受'],
};

export function ConsentManager() {
  const pathname = usePathname() || '/';
  const locale = /^(en|de|tr|es|it|pt|ru|ar|zh)$/.test(pathname.split('/')[1]) ? pathname.split('/')[1] : 'fr';
  const t = consentCopy(locale);
  const isTravel = /\/(travel|voyages|trips|reisen|seyahat|viajes|viaggi|viagens|puteshestviya|rihlat)(\/|$)/.test(pathname);
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState<'notice' | 'preferences' | null>(null);
  const [choice, setChoice] = useState(deniedConsent());
  const [revision, setRevision] = useState(0);
  const dialog = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const manualOpener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const update = () => {
      const saved = readConsent();
      setChoice(saved);
      if (!saved.updatedAt) setPanel('notice');
      setRevision(n => n + 1);
    };
    const openPreferences = () => {
      manualOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setChoice(readConsent());
      setPanel('preferences');
    };
    update(); setReady(true);
    window.addEventListener(CONSENT_CHANGED, update);
    window.addEventListener('bosphoras:open-consent', openPreferences);
    return () => { window.removeEventListener(CONSENT_CHANGED, update); window.removeEventListener('bosphoras:open-consent', openPreferences); };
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
  useEffect(() => { if (panel === 'preferences') dialog.current?.focus(); }, [panel]);
  const choose = (value: { analytics: boolean; advertising: boolean; support: boolean }) => {
    saveConsent(value);
    setPanel(null);
    (manualOpener.current || opener.current)?.focus();
    manualOpener.current = null;
  };
  const [noticeTitle, noticeBody, noticeDetails, noticeAccept] = cookieNotice[locale] || cookieNotice.en;
  const noticeButton = 'rounded-lg text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#193344]';
  return <>
    {!isTravel && <button ref={opener} type="button" disabled={!ready} hidden={panel === 'notice'} onClick={() => { setChoice(readConsent()); setPanel('preferences'); }} className={styles.preferences}>{t.settings}</button>}
    {panel === 'notice' && <aside aria-labelledby="cookie-notice-title" dir={locale === 'ar' ? 'rtl' : undefined} className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-[100] mx-auto flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-[#193344] shadow-lg sm:px-4 sm:py-3">
      <div className="min-w-0 flex-[1_1_16rem]">
        <h2 id="cookie-notice-title" className="text-sm font-semibold">{noticeTitle}</h2>
        <p className="text-xs leading-5 text-slate-600">{noticeBody}</p>
      </div>
      <div dir="ltr" className="mx-auto grid w-full min-w-0 max-w-[360px] shrink-0 grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1.1fr)] items-stretch gap-1.5 sm:w-[350px] sm:gap-2">
        <button type="button" className={`${noticeButton} flex min-h-11 min-w-0 items-center justify-center whitespace-normal px-1 text-center text-xs leading-tight [overflow-wrap:anywhere] text-[#193344] underline underline-offset-4 sm:text-sm`} onClick={() => setPanel('preferences')}>{noticeDetails}</button>
        <button type="button" className={`${noticeButton} flex min-h-[52px] min-w-0 items-center justify-center whitespace-normal border border-[#526477] px-2 py-2 text-center text-xs leading-tight [overflow-wrap:anywhere] text-[#193344] hover:bg-slate-100 sm:px-3 sm:text-sm`} onClick={() => choose({ analytics: false, advertising: false, support: false })}>{t.reject}</button>
        <button type="button" className={`${noticeButton} flex min-h-[52px] min-w-0 items-center justify-center whitespace-normal bg-[#136b45] px-2 py-2 text-center text-xs leading-tight [overflow-wrap:anywhere] text-white hover:bg-[#105a3a] sm:px-3 sm:text-sm`} onClick={() => choose({ analytics: true, advertising: true, support: true })}>{noticeAccept}</button>
      </div>
    </aside>}
    {panel === 'preferences' && <section ref={dialog} tabIndex={-1} role="dialog" aria-modal="false" aria-labelledby="privacy-choice-title" dir={locale === 'ar' ? 'rtl' : undefined} className={styles.panel}>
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
