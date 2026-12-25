/** Preview hotel engine. Preserve the existing four currencies and add the currencies
 * explicitly documented for standard Nuitée WhiteLabel deep links.
 * Reference: https://docs.nuitee.com/docs/deeplinking-to-whitelabel
 * Do not assume the larger SSO-specific list works for normal checkout.
 * All amounts are obtained directly from the supplier in the requested currency. */
export const hotelCurrencies = ["EUR","USD","GBP","TRY","AED","AUD","BRL","CAD","CNY","EGP","FJD","HKD","IDR","INR","JPY","LKR","MAD","MNT","MUR","MXN","MYR","PHP","RON","RUB","SAR","SGD","THB","TWD","ZAR"] as const;
export function validHotelCurrency(code:string):boolean{return (hotelCurrencies as readonly string[]).includes(code);}

