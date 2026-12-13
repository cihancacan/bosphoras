import { nonDomPaths } from '@/data/nonDomGuide';
import { taxRelocationPaths, taxRelocationLabels } from '@/data/taxRelocationPaths';
import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import { t, localeDir } from '@/lib/i18n';
import { getLocalePath } from '@/lib/routes';
import { getSlugForPage } from '@/data/pages/types';
import { FooterGuideLinks } from './FooterGuideLinks';

interface FooterProps {
  locale: Locale;
}

export function Footer({ locale }: FooterProps) {
  const year = new Date().getFullYear();

  const slug = (id: string) => getSlugForPage(id, locale) ?? '/';
  const linkTo = (id: string) => getLocalePath(locale, slug(id));

  const serviceLinks = [
    { label: locale === 'fr' ? 'Installation en Turquie' : locale === 'en' ? 'Relocate to Turkey' : locale === 'ru' ? 'Переезд в Турцию' : 'الانتقال إلى تركيا', href: linkTo('relocate') },
    { label: locale === 'fr' ? 'Conseil Juridique & Fiscal' : locale === 'en' ? 'Legal & Tax Advisory' : locale === 'ru' ? 'Юридические и налоговые услуги' : 'الاستشارات القانونية والضريبية', href: linkTo('legal-tax') },
    { label: locale === 'fr' ? "Création d'Entreprise" : locale === 'en' ? 'Company Formation' : locale === 'ru' ? 'Создание компании' : 'تأسيس الشركات', href: linkTo('business-setup') },
    { label: taxRelocationLabels[locale], href: taxRelocationPaths[locale] },
    { label: locale === 'fr' ? 'Santé & Assurance' : locale === 'en' ? 'Health & Insurance' : locale === 'ru' ? 'Здоровье и страхование' : 'الصحة والتأمين', href: linkTo('health-insurance') },
    { label: locale === 'fr' ? 'Immobilier & Relocation' : locale === 'en' ? 'Property & Relocation' : locale === 'ru' ? 'Недвижимость и переезд' : 'العقارات والانتقال', href: linkTo('property') },
    { label: locale === 'fr' ? 'Investissement' : locale === 'en' ? 'Investment Partners' : locale === 'ru' ? 'Инвестиции' : 'الاستثمار', href: locale === 'fr' ? '/investissement' : '/'+locale+'/investment' },
    { label: locale === 'fr' ? 'Projets' : locale === 'en' ? 'Projects' : locale === 'ru' ? 'Проекты' : 'المشاريع', href: locale === 'fr' ? '/investissement/projets' : '/'+locale+'/investment/projects' },
    { label: locale === 'fr' ? 'Investisseurs' : locale === 'en' ? 'Investors' : locale === 'ru' ? 'Инвесторам' : 'المستثمرين', href: locale === 'fr' ? '/investissement/investisseurs' : '/'+locale+'/investment/investors' },
    { label: locale === 'fr' ? 'Entreprises : financement' : locale === 'en' ? 'Business funding' : locale === 'ru' ? 'Финансирование бизнеса' : 'تمويل الشركات', href: locale === 'fr' ? '/investissement/entrepreneurs' : '/'+locale+'/investment/entrepreneurs' },
    { label: locale === 'fr' ? 'Bureaux privés' : locale === 'en' ? 'Private Offices' : locale === 'ru' ? 'Частные офисы' : 'مكاتب خاصة', href: linkTo('offices') },
    { label: locale === 'fr' ? 'Conciergerie de Luxe' : locale === 'en' ? 'Luxury Concierge' : locale === 'ru' ? 'Консьерж-сервис премиум-класса' : 'كونسيرج فاخر', href: linkTo('luxury-concierge') },
  ];

  const cityLinks = [
    { label: locale === 'ar' ? 'إسطنبول' : locale === 'ru' ? 'Стамбул' : 'Istanbul', href: linkTo('istanbul') },
    { label: locale === 'ar' ? 'بودروم' : locale === 'ru' ? 'Бодрум' : 'Bodrum', href: linkTo('bodrum') },
    { label: locale === 'ar' ? 'أنطاليا' : locale === 'ru' ? 'Анталья' : 'Antalya', href: linkTo('antalya') },
  ];

  const informationLinks = [
    { label: {fr:'Tous les guides et services',en:'All guides and services',ru:'Все руководства и услуги',ar:'جميع الأدلة والخدمات'}[locale], href: '/guides/'+locale },
    { label: locale === 'fr' ? 'Régime Non-Dom Turquie' : locale === 'en' ? 'Turkey Non-Dom Tax Regime' : locale === 'ru' ? 'Non-Dom в Турции' : 'نظام Non-Dom في تركيا', href: nonDomPaths[locale] },
    { label: locale === 'fr' ? 'À propos' : locale === 'en' ? 'About' : locale === 'ru' ? 'О нас' : 'من نحن', href: linkTo('about') },
    { label: locale === 'fr' ? 'Conformité & confiance' : locale === 'en' ? 'Compliance & Trust' : locale === 'ru' ? 'Комплаенс и доверие' : 'الامتثال والثقة', href: linkTo('compliance') },
    { label: locale === 'fr' ? 'Partenaires & réseau' : locale === 'en' ? 'Partners & Network' : locale === 'ru' ? 'Партнеры и сеть' : 'الشركاء والشبكة', href: linkTo('partners') },
    { label: locale === 'fr' ? 'Cercle privé' : locale === 'en' ? 'Private Access Club' : locale === 'ru' ? 'Частный клуб' : 'النادي الخاص', href: linkTo('private-club') },
    { label: locale === 'fr' ? 'Demande d’adhésion' : locale === 'en' ? 'Membership application' : locale === 'ru' ? 'Заявка на членство' : 'طلب عضوية', href: linkTo('membership-application') },
    { label: locale === 'fr' ? 'Diagnostic privé' : locale === 'en' ? 'Private Assessment' : locale === 'ru' ? 'Частная консультация' : 'تقييم خاص', href: linkTo('private-assessment') },
    { label: locale === 'fr' ? 'Carrières & recrutement' : locale === 'en' ? 'Careers & recruitment' : locale === 'ru' ? 'Карьера и вакансии' : 'الوظائف والتوظيف', href: (locale === 'fr' ? '/carrieres' : '/' + locale + '/carrieres') },
    { label: locale === 'fr' ? 'Questions fréquentes' : locale === 'en' ? 'FAQ' : locale === 'ru' ? 'Вопросы и ответы' : 'أسئلة شائعة', href: linkTo('faq') },
  ];

  const legalLinks = [
    { label: locale === 'fr' ? 'Mentions légales' : locale === 'en' ? 'Legal notice' : locale === 'ru' ? 'Правовая информация' : 'الإشعارات القانونية', href: linkTo('legal-notice') },
    { label: locale === 'fr' ? 'CGU' : locale === 'en' ? 'Terms of Use' : locale === 'ru' ? 'Условия использования' : 'شروط الاستخدام', href: linkTo('terms-use') },
    { label: locale === 'fr' ? 'CGV' : locale === 'en' ? 'Terms of Sale' : locale === 'ru' ? 'Условия продажи' : 'شروط البيع', href: linkTo('terms-sale') },
    { label: locale === 'fr' ? 'Confidentialité' : locale === 'en' ? 'Privacy Policy' : locale === 'ru' ? 'Политика конфиденциальности' : 'سياسة الخصوصية', href: linkTo('privacy-policy') },
    { label: locale === 'ru' ? 'Cookies' : locale === 'ar' ? 'ملفات تعريف الارتباط' : 'Cookies', href: linkTo('cookies-policy') },
    { label: locale === 'fr' ? 'Protection des informations confidentielles' : locale === 'en' ? 'Protection of Confidential Information' : locale === 'ru' ? 'Защита конфиденциальной информации' : 'حماية المعلومات السرية', href: linkTo('confidential-info') },
  ];

  const localAreasTitle = locale === 'fr' ? 'Villes d’intervention' : locale === 'en' ? 'Local service areas' : locale === 'ru' ? 'Города обслуживания' : 'مدن خدماتنا';
  const informationTitle = locale === 'fr' ? 'Informations' : locale === 'en' ? 'Information' : locale === 'ru' ? 'Информация' : 'معلومات';
  const legalTitle = locale === 'fr' ? 'Légal' : locale === 'en' ? 'Legal' : locale === 'ru' ? 'Правовая информация' : 'قانوني';
  const membershipLabel = locale === 'fr' ? 'Demande d’adhésion' : locale === 'en' ? 'Membership application' : locale === 'ru' ? 'Заявка на членство' : 'طلب عضوية';

  return (
    <footer className="border-t border-[#e1e5e5] bg-[#f5f5f3] text-[#202629]" lang={locale} dir={localeDir[locale]} aria-label={{fr:"Pied de page",en:"Footer",ru:"Нижняя часть страницы",ar:"تذييل الصفحة"}[locale]}>
      <div className="hidden" aria-hidden="true" />
      <div className="container-editorial py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div>
            <Link href={getLocalePath(locale, '/')} className="group mb-6 inline-flex flex-col leading-none" aria-label={locale==='fr'?'Bosphoras — Accueil':locale==='en'?'Bosphoras — Home':locale==='ru'?'Bosphoras — Главная':'بوسفوراس — الرئيسية'}>
              <span style={{ fontFamily: "var(--font-bosphoras-logo), sans-serif" }} className="text-sm font-normal uppercase tracking-[0.18em] text-[#202629] transition-colors duration-300 group-hover:text-[#193344] sm:text-base">Bosphoras</span>
              <span className="mt-1 text-[0.6rem] uppercase tracking-[0.25em] text-[#193344]">{t(locale, 'footer.tagline')}</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#53616b]">
              {locale === 'fr' && 'Bureau privé pour investisseurs internationaux, familles et entrepreneurs en Turquie.'}
              {locale === 'en' && 'Private office for international investors, families and entrepreneurs in Turkey.'}
              {locale === 'ru' && 'Частный офис для международных инвесторов, семей и предпринимателей в Турции.'}
              {locale === 'ar' && 'مكتب خاص للمستثمرين الدوليين والعائلات ورجال الأعمال في تركيا.'}
            </p>
            <div className="mt-7 space-y-2 text-sm text-[#53616b]">
              <p><a href="tel:+905467699996" className="transition-colors duration-200 hover:text-[#193344]">+90 546 769 99 96</a></p>
              <p><a href="https://wa.me/905467699996" target="_blank" rel="noreferrer" className="transition-colors duration-200 hover:text-[#193344]">WhatsApp @bosphoras</a></p>
              <p><a href="mailto:contact@bosphoras.com" className="transition-colors duration-200 hover:text-[#193344]">contact@bosphoras.com</a></p>
            </div>
          </div>
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#202629]">{t(locale, 'nav.services')}</h3>
            <ul className="space-y-3">{serviceLinks.map((link) => <li key={link.href}><Link href={link.href} className="text-sm text-[#53616b] transition-colors duration-200 hover:text-[#193344]">{link.label}</Link></li>)}</ul>
          </div>
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#202629]">{localAreasTitle}</h3>
            <ul className="space-y-3">{cityLinks.map((link) => <li key={link.href}><Link href={link.href} className="text-sm text-[#53616b] transition-colors duration-200 hover:text-[#193344]">{link.label}</Link></li>)}</ul>
            <h3 className="mb-5 mt-10 text-xs font-semibold uppercase tracking-[0.25em] text-[#202629]">{informationTitle}</h3>
            <ul className="space-y-3">{informationLinks.map((link) => <li key={link.href}><Link href={link.href} className="text-sm text-[#53616b] transition-colors duration-200 hover:text-[#193344]">{link.label}</Link></li>)}</ul>
          </div>
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#202629]">{legalTitle}</h3>
            <ul className="space-y-3">{legalLinks.map((link) => <li key={link.href}><Link href={link.href} className="text-sm text-[#53616b] transition-colors duration-200 hover:text-[#193344]">{link.label}</Link></li>)}</ul>
            <Link href={linkTo('membership-application')} className="mt-8 inline-flex border border-[#193344] px-5 py-3 text-xs font-medium tracking-normal text-[#193344] transition-colors duration-200 hover:bg-[#193344] hover:text-white">{membershipLabel}</Link>
          </div>
        </div>
        <FooterGuideLinks locale={locale} />
        <div className="mt-14 flex flex-col items-center justify-center gap-4 border-t border-[#e1e5e5] pt-8">
          <p className="text-center text-xs tracking-[0.1em] text-[#647078]">© {year} Bosphoras. {t(locale, 'footer.rights')}</p>
        </div>
      </div>
    </footer>
  );
}
