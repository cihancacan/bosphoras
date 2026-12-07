/** Currencies offered by the Bosphoras white-label currency chooser, checked 2026-12-07. */
export const bosAlgoCurrencies = 'AED AMD ARS AUD AZN BRL CAD CHF CLP CNY COP CVE CZK DKK DOP EGP EUR FJD GBP GEL GHS HKD HUF IDR ILS INR ISK JPY KRW KZT LKR MAD MNT MUR MXN MYR NGN NOK NZD PEN PHP PKR PLN QAR RON RUB SAR SEK SGD THB TRY TWD UAH USD VND XOF XPF ZAR'.split(' ');
const countriesByCurrency: Record<string, string> = {
  AED:'AE',AMD:'AM',ARS:'AR',AUD:'AU CX CC KI NR NF TV',AZN:'AZ',BRL:'BR',CAD:'CA',CHF:'CH LI',CLP:'CL',CNY:'CN',COP:'CO',CVE:'CV',CZK:'CZ',DKK:'DK FO GL',DOP:'DO',EGP:'EG',EUR:'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK AD MC SM VA AX BL GF GP MF MQ PM RE YT',FJD:'FJ',GBP:'GB GG IM JE',GEL:'GE',GHS:'GH',HKD:'HK',HUF:'HU',IDR:'ID',ILS:'IL PS',INR:'IN',ISK:'IS',JPY:'JP',KRW:'KR',KZT:'KZ',LKR:'LK',MAD:'MA EH',MNT:'MN',MUR:'MU',MXN:'MX',MYR:'MY',NGN:'NG',NOK:'NO SJ BV',NZD:'NZ CK NU PN TK',PEN:'PE',PHP:'PH',PKR:'PK',PLN:'PL',QAR:'QA',RON:'RO',RUB:'RU',SAR:'SA',SEK:'SE',SGD:'SG',THB:'TH',TRY:'TR',TWD:'TW',UAH:'UA',USD:'US AS BQ EC FM GU IO MH MP PA PR PW SV TC TL UM VG VI',VND:'VN',XOF:'BJ BF CI GW ML NE SN TG',XPF:'PF NC WF',ZAR:'ZA',
};
const countryCurrency = Object.fromEntries(Object.entries(countriesByCurrency).flatMap(([currency, countries]) => countries.split(' ').map(country => [country, currency])));
const languageCurrency: Record<string,string> = { en:'GBP',fr:'EUR',de:'EUR',es:'EUR',it:'EUR',pt:'EUR',tr:'TRY',ar:'AED',ru:'RUB',zh:'CNY' };

export function suggestedBosAlgoCurrency(country: string | null, language: string) {
  if (country && countryCurrency[country.toUpperCase()]) return countryCurrency[country.toUpperCase()];
  try {
    const languageTag = new Intl.Locale(language);
    if (languageTag.region && countryCurrency[languageTag.region]) return countryCurrency[languageTag.region];
    return languageCurrency[languageTag.language] || 'EUR';
  } catch { return 'EUR'; }
}

export function currencyDigits(currency: string) {
  return new Intl.NumberFormat('en', {style:'currency',currency}).resolvedOptions().maximumFractionDigits;
}

export function convertBosAlgoMinor(amount: number, from: string, to: string, rates: Record<string,number>) {
  if (from === to) return amount;
  if (!(rates[from] > 0) || !(rates[to] > 0)) throw new Error('Currency unavailable');
  return Math.round(amount / 10 ** currencyDigits(from) * rates[to] / rates[from] * 10 ** currencyDigits(to));
}
