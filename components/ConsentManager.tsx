'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CONSENT_CHANGED, deniedConsent, readConsent, saveConsent } from '@/lib/measurement/consent';
import { configureGoogle, setAPIEnabled, trackPage } from '@/lib/measurement/client';
import styles from './ConsentManager.module.css';
import { consentCopy } from '@/lib/measurement/copy';
const travelNotice: Record<string, [string, string, string]> = {
  fr: ['Bon voyage avec Bosphoras.', 'Avec votre accord, les cookies nous aident à comprendre les visites, mesurer nos annonces et activer le chat.', 'Détails'],
  en: ['Enjoy the journey with Bosphoras.', 'With your permission, cookies help us understand visits, measure our ads and enable chat.', 'Details'],
  de: ['Gute Reise mit Bosphoras.', 'Mit Ihrer Zustimmung helfen Cookies uns, Besuche und Anzeigen zu messen und den Chat zu aktivieren.', 'Details'],
  tr: ['Bosphoras ile iyi yolculuklar.', 'İzninizle çerezler ziyaretleri ve reklamları ölçmemize ve sohbeti açmamıza yardımcı olur.', 'Ayrıntılar'],
  es: ['Buen viaje con Bosphoras.', 'Con tu permiso, las cookies nos ayudan a medir las visitas y los anuncios y a activar el chat.', 'Detalles'],
  it: ['Buon viaggio con Bosphoras.', 'Con il tuo consenso, i cookie ci aiutano a misurare visite e annunci e ad attivare la chat.', 'Dettagli'],
  pt: ['Boa viagem com a Bosphoras.', 'Com a sua permissão, os cookies ajudam-nos a medir visitas e anúncios e a ativar o chat.', 'Detalhes'],
  ru: ['Приятного путешествия с Bosphoras.', 'С вашего согласия cookie помогают измерять посещения и рекламу и включать чат.', 'Подробнее'],
  ar: ['رحلة سعيدة مع Bosphoras.', 'بموافقتك، تساعدنا ملفات الارتباط على قياس الزيارات والإعلانات وتفعيل الدردشة.', 'التفاصيل'],
  zh: ['祝您与 Bosphoras 旅途愉快。', '经您同意，Cookie 可帮助我们统计访问、衡量广告和启用聊天。', '详情'],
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
      if (!saved.updatedAt) setPanel(isTravel ? 'notice' : 'preferences');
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
  useEffect(() => { if (panel === 'preferences') dialog.current?.focus(); }, [panel]);
  const choose = (value: { analytics: boolean; advertising: boolean; support: boolean }) => {
    saveConsent(value);
    setPanel(null);
    (manualOpener.current || opener.current)?.focus();
    manualOpener.current = null;
  };
  const [noticeTitle, noticeBody, noticeDetails] = travelNotice[locale] || travelNotice.en;
  const noticeButton = 'min-h-11 rounded-lg border border-[#526477] px-3 text-sm font-semibold text-[#193344] hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#bf0d51]';
  return <>
    {!isTravel && <button ref={opener} type="button" disabled={!ready} onClick={() => { setChoice(readConsent()); setPanel('preferences'); }} className={styles.preferences}>{t.settings}</button>}
    {panel === 'notice' && <aside aria-labelledby="travel-cookie-notice-title" dir={locale === 'ar' ? 'rtl' : undefined} className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-[100] mx-auto flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-[#193344] shadow-lg sm:px-4 sm:py-3">
      <div className="min-w-0 flex-[1_1_16rem]">
        <h2 id="travel-cookie-notice-title" className="text-sm font-semibold">{noticeTitle}</h2>
        <p className="text-xs leading-5 text-slate-600">{noticeBody}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={noticeButton} onClick={() => choose({ analytics: true, advertising: true, support: true })}>{t.accept}</button>
        <button type="button" className={noticeButton} onClick={() => choose({ analytics: false, advertising: false, support: false })}>{t.reject}</button>
        <button type="button" className="min-h-11 rounded-lg px-1 text-xs font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#bf0d51]" onClick={() => setPanel('preferences')}>{noticeDetails}</button>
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
