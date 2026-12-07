'use client';

import { useState } from 'react';
import { Check, ChevronDown, Globe2, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { TravelLocale } from '@/lib/travel/i18n';
import { bosAlgoCurrencyCopy, bosAlgoCurrencySearchCopy } from './bosAlgoCurrencyCopy';
import styles from './BosAlgoSelect.module.css';

const popular = ['EUR', 'USD', 'GBP', 'TRY', 'AED', 'CHF', 'CAD', 'AUD', 'JPY', 'CNY'];
const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

type Props = {
  locale: TravelLocale;
  currency: string;
  preference: string;
  currencies: string[];
  loading: boolean;
  unavailable: boolean;
  onChoose: (value: string) => void;
};

export function BosAlgoCurrencyPicker({ locale, currency, preference, currencies, loading, unavailable, onChoose }: Props) {
  const t = bosAlgoCurrencyCopy[locale];
  const copy = bosAlgoCurrencySearchCopy[locale];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const names = new Intl.DisplayNames(locale, { type: 'currency' });
  const search = normalize(query.trim());
  const available = [...new Set([...popular.filter(code => currencies.includes(code)), ...currencies])];
  const matches = available.filter(code => normalize(code + ' ' + names.of(code)).includes(search));

  function select(value: string) {
    onChoose(value);
    setOpen(false);
    setQuery('');
  }

  return (
    <div className={styles.currencyBar}>
      <Dialog open={open} onOpenChange={next => { setOpen(next); if (!next) setQuery(''); }}>
        <DialogTrigger asChild>
          <button type="button" className={styles.currencyTrigger} aria-label={t.currency + ' · ' + currency}>
            <Globe2 aria-hidden="true" />
            <span>{preference === 'auto' ? t.automatic + ' · ' : ''}<bdi>{currency}</bdi></span>
            <ChevronDown aria-hidden="true" />
          </button>
        </DialogTrigger>
        <DialogContent dir={locale === 'ar' ? 'rtl' : 'ltr'} className={styles.currencyDialog} aria-describedby={undefined}>
          <DialogTitle>{t.currency}</DialogTitle>
          <label className={styles.currencySearch}>
            <Search aria-hidden="true" />
            <input type="search" aria-label={copy.search} placeholder={copy.search} value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <button type="button" className={styles.currencyOption} aria-pressed={preference === 'auto'} onClick={() => select('auto')}>
            <span>{t.automatic}</span>{preference === 'auto' && <Check aria-hidden="true" />}
          </button>
          <ul className={styles.currencyList}>
            {matches.map(code => (
              <li key={code}>
                <button type="button" className={styles.currencyOption} aria-pressed={preference === code} onClick={() => select(code)}>
                  <span><bdi>{code}</bdi> · {names.of(code)}</span>{preference === code && <Check aria-hidden="true" />}
                </button>
              </li>
            ))}
            {!matches.length && <li role="status">{copy.empty}</li>}
          </ul>
        </DialogContent>
      </Dialog>
      <span className={styles.currencyStatus} role="status">{loading ? '…' : unavailable ? t.unavailable : ''}</span>
    </div>
  );
}
