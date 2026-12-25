# Preview hotel rate parity gate

Official documentation checked 2026-12-16:
- https://docs.nuitee.com/docs/revenue-management-and-commission — SSP is used for public pricing control; rates below it must not be publicly exposed.
- https://docs.nuitee.com/docs/deeplinking-to-whitelabel — an offerId checkout initiates automatic prebook; hotel detail links accept meal-plan filters.
- https://docs.nuitee.com/reference/post_hotels-rates — offerRetailRate and suggestedSellingPrice are distinct fields.

## Current guard
No public display below SSP. No artificial mark-up, account settings change, booking or prebook. No use of paid public-price enrichment. The account-specific comparison and commission remain unverified. The fallback opens the exact hotel and same dates/occupancies/currency/language/nationality; where every requested room shares a supported meal-plan code it passes the documented filter. This is not an offer-specific selection or a guaranteed price match.

## Required validation before release
1. Use identical property, dates, occupancy including children's ages, nationality and currency in the existing account-owned WL and preview.
2. Match room category, meal plan, payment timing, cancellation policy and included/excluded taxes before comparing prices.
3. Record both totals and the source of any price-floor mismatch, without storing guest identities, credentials or offer tokens.
4. Verify account pricing settings and the commercial treatment of API offers with the authorized account/supplier. If no matching public rate exists, keep the fallback and do not claim parity.
5. Only after explicit authorization to test the supplier prebook/checkout, verify checkout price and attribution without completing a real booking. Keep HOTEL_ENGINE_CHECKOUT_VERIFIED off until that evidence and approval exist.

Aggregate preview runtime log counters identify missing currency, public floor presence and relative price-floor gaps; no raw offer identifiers or customer details are logged.

## Public reference display (Preview)
The user requested prices be displayed. If retail is below SSP, show the SSP supplied by Nuitée as an indicative public stay price, not a bookable rate. Never add it to the lower retail rate or expose the underlying lower amount, cancellation monetary amounts or payment terms. Do not add separately disclosed fees to SSP, since its source may already include them. Confirm taxes and price on the exact hotel white-label fallback. Reference offers cannot use offerId checkout. Package and membership-restricted offers remain excluded. No margin or account changes.

