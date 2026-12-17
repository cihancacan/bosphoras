# BosAlgo Select / Compare — preview access report

Checked 7 December 2026. Branch: `preview/bosalgo-select-compare`. No production release, booking, purchase, price-index request or recurring refresh was performed.

## Nuitée access

The owner configured the existing Production PRIVATE key as the repository Actions secret NUITEE_API_KEY. The agent did not reveal or copy the key. Authenticated supplier requests now succeed (HTTP 200), exclusively on the server runner. All twelve hotel identities are verified by supplier name, country and address.

The bounded rates probe returned eight offers for 21–23 January 2027, one room, two adults, EUR, French nationality. It provided no named public-platform source evidence. **This is not proof that enrichment is disabled, and it does not establish Booking.com, Expedia or Hotels.com display rights.** No competitor prices were released. The reviewed comparison quote/authorization store stays empty. Separate dated own-store observations are now shown in preview as described below.

Evidence: [authenticated access run](https://github.com/cihancacan/bosphoras/actions/runs/47791397081) and [final exact-property verification](https://github.com/cihancacan/bosphoras/actions/runs/47792357741). The first attempt had no runner credential; the later authenticated run supersedes that access result. The API tests use only hotel content and one bounded hotel-rates request. No booking/prebook, markup change, paid Price Index request, subscription activation or recurring schedule was performed. Raw rate responses are not retained.

## Official documentation checked

- [Hotel rates](https://docs.nuitee.com/reference/post_hotels-rates): enrichment is account dependent. `suggestedSellingPrice` is a selling-floor field, and source attribution alone does not establish room-level comparison equivalence or display rights.
- [Revenue management](https://docs.nuitee.com/docs/revenue-management-and-commission): public prices must respect SSP; package/CUG prices must be fenced. The gate requires explicit public permission and a known public selling floor.
- [Public price cache](https://docs.nuitee.com/reference/getpublicprice): beta, cached, source timestamps and tax-inclusive totals may exist. Hotels.com may appear, but account availability is not guaranteed. This endpoint is billable and was not called.
- [API pricing](https://docs.nuitee.com/reference/api-pricing-usage-costs): standard content/rates access is subject to account terms and fair-use/search ratios. No subscription or recurring job was enabled.
- [Hotel identity](https://docs.nuitee.com/reference/get_data-hotel): check supplier ID, property name, country and address together.

## Existing integrations

- Next.js 13.5.1 / React 18 / TypeScript. Existing `/travel` language negotiation leads to the canonical booking entry (`/voyages` in French). This routing remains intact.
- The existing account-owned white-label domain is `booking.bosphoras.com`; existing mappings and query conventions are reused. Reservations and checkout remain with Nuitée.
- Vercel project `bosphoras`, `prj_ESIhl7acsPM8LTZgdAshCLScinKm`, team `team_VaAuf9lhCwRQrAJeyoaNfeXw`, Node 24. Environment inventory was denied with HTTP 403. The documented CLI fallback found no usable authenticated local credentials. No environment values were retrieved.
- Supabase project `udbzytlmcnljlegmolcx` (Bosphoras Property Desk), healthy. Table-name inventory only: property/CRM/recruitment and newsletter integrations already exist, with RLS enabled. No travel price store exists. No rows, customer records, schema, grants or settings were changed.

## Twelve hotel identities

All twelve IDs below were checked against authenticated hotel-detail API responses on 7 December 2026. Similar names and independently sold private suites were excluded.

| Hotel | Existing Nuitée ID | Existing exact-property photo |
|---|---|---|
| Marina Bay Sands | lp52e1e | Yes |
| Burj Al Arab | lp2a16c | No |
| Bellagio | lp1d30e | Yes |
| Atlantis The Royal | lp6556acf7 | Yes |
| Ritz Paris | lp1aaee | No |
| The Plaza New York | lp19b62 | No |
| The Peninsula Istanbul | lp6558f17c | Yes |
| The Savoy London | lp2a32f | Yes |
| Soneva Jani | lp9218d | Yes |
| The Beverly Hills Hotel | lp1e498 | Yes |
| Fontainebleau Miami Beach | lp3a64c | No |
| Maxx Royal Belek | lp77b33 | No |

Fontainebleau Las Vegas, Maxx Royal Kemer/Bodrum, other Ritz hotels and other Peninsula hotels are deliberately excluded as matches. All twelve cards now have exterior photographs. Existing exact-property photos are reused where possible, with five credited Commons exterior photos and a supplier exterior for Burj Al Arab. Existing private-preview photo rights restrictions remain; production enablement requires review.

## Preview behavior and comparison gate

- The section appears immediately after reassurance in the existing booking homepage, with 4 desktop / 2 mobile cards, all 12 hotels, ten complete locale dictionaries and Arabic RTL.
- All twelve verified hotel IDs link directly to their property on `booking.bosphoras.com`. The generic fallback remains available for any future unresolved identity.
- Ten dated own-store offers for 21–23 December 2026, one room/two adults, are shown until their observed/cancellation/display expiry. Burj Al Arab and Soneva Jani retain fallback. No competitor claim is released: the comparison snapshot has no authorizations or quotes.
- The server gate requires exact hotel/room mapping, dates, room occupancy and child ages, board, bed, view, currency, nationality/market, payment and complete cancellation schedule. Mandatory taxes/fees must be included, the rate must permit public display, and the selling floor must be respected. Missing/unknown data suppresses comparisons.
- Authorized quotes must be under 15 minutes old, unexpired, no more than 5 minutes apart, and within source permission expiry. The lowest eligible comparator is used. A competitor that is cheaper produces no positive saving claim.
- Cards show average nightly amounts; whole-stay totals, dates, occupancy, conditions and verification time are available in the information disclosure. Booking links preserve dates, currency and occupancy. They do not promise that an observed room is held for checkout.
- No supplier call occurs on page view. The endpoint reads reviewed server-only hotel data, optionally fetches hourly-cached free daily FX reference data, and emits only filtered/conversion display fields with `no-store`; client timers remove expired prices. There is no public quote-ingestion endpoint and no scheduled updater.
- Both section and endpoint are limited to Preview/development. Production remains disabled even if this branch is later merged without an explicit activation change.

## Checks

90 comparison, currency, fallback, localization, booking handoff and regression tests passed. TypeScript check passed. Browser and final preview checks are recorded below.

## Remaining before real comparison activation

Establish per-source display authorization with Nuitée (API access and twelve identities are confirmed); obtain room-level comparable public observations and public Bosphoras selling rates; review photos for public commercial reuse; test actual authorized prices and freshness end to end. Until those prerequisites are met, keep competitor comparisons suppressed. Own-store dated observations remain separate. Production needs owner validation.

## Currency and discount presentation — 7 December 2026

- 58 currencies verified in the booking.bosphoras.com currency chooser; conversion choices are limited to the intersection with the active FX feed. Country header selects the automatic default; browser language/region is a fallback (GB→GBP, US→USD, TR→TRY, AE→AED). Unavailable currencies default to EUR with a visible message. A manual choice is remembered locally, with an Automatic reset. Booking handoffs retain the selected supported currency, dates and occupants.
- [ExchangeRate-API free access documentation](https://www.exchangerate-api.com/docs/free) checked today: no account, key, paid subscription or recurring job is created. The fixed EUR feed is cached server-side for one hour. Only converted hotel amounts and source dates leave the endpoint; no raw FX table is redistributed or committed. Data older than 48 hours or dated in the future is rejected. Conversion timestamps and final-price confirmation appear in the information disclosure; source attribution appears beside the central photo-credits link.
- Struck amounts are the actual before-discount nightly figures observed beside each selected same-offer Bosphoras rate, including the same separately displayed fees per night. No synthetic +20% reference, competitor reference, historical-low claim or guessed discount is used. References require recorded evidence and a value above the observed payable nightly price. Fontainebleau's selected cancellable offer was rechecked: EUR328 crossed/EUR297 nightly, EUR594 total, taxes included, same two-night dates and occupancy.
- Observed source amounts were rounded on the booking engine. The cards omit “approximately” and ≈; details disclose recorded rounding and that the booking engine confirms availability and the final charge. Reference FX conversion is a display conversion, not a newly obtained supplier quote. Source and converted rates use correct currency precision, including JPY/KRW zero decimals.
- All 12 photo authors, source pages, licences and resize/crop notices are included in the existing photo credits page. None appears inside the hotel information disclosure. Existing production gating remains in place.

Browser verification: USD selection changed both original and discounted prices, the same currency reached the booking URL with the exact stay, reload retained USD, and JPY displayed no decimals. At 390px the grid has two columns, ten crossed references and no horizontal overflow. The central credits accordion shows all twelve hotel authors/sources and the five Commons licences/crop notices.

## Winter selection and scheduled-feed integration

- Preview replaced Burj Al Arab and Soneva Jani with Rixos Tersane Istanbul (lp656c3c91) and Kulm Hotel St. Moritz (lp1c1f8). The Bosphoras storefront independently showed the selected public offers for December 21–23, 2026, one room and two adults. The new rates have their own timestamps and cancellation cutoffs. The preview displays only cards with a valid price.
- External rates may display together for the same Bosphoras offer only after source rights and exact room, occupancy, dates, market, taxes, payment and cancellation are validated. Nuitée SSP can name a platform but is a selling floor, and the paid Price Index endpoint alone does not provide the full matching evidence required here. An approved room-level feed is needed for the automated comparator.
- A trusted server feed can be connected in preview by setting `BOSALGO_VERIFIED_RATE_FEED_URL` (HTTPS) and `BOSALGO_VERIFIED_RATE_FEED_TOKEN` (bearer secret). The API reads JSON with `publicRates` in the existing public snapshot format and an optional `comparisons` using the existing authorization/quote schema. The source must supply fresh, normalized public Bosphoras offers and any authorized comparator quotes. It receives `day`, `checkin`, and `checkout` in ISO date format. Schedule the publisher after midnight Istanbul; the date key advances daily in that timezone, while the stay advances every Monday to Monday–Wednesday two weeks out. The reader caches the feed for one hour, rejects incomplete, stale or out-of-window rates, and does not carry an old offer into a new period. Setting the URL switches the site to the feed; validate before setting it.
- No publishing feed or paid Price Index calls have been activated. The fallback for the unconfigured preview is the existing time-limited reviewed Bosphoras snapshot.

## Production approval — 7 December 2026

The Bosphoras owner authorized the production release and confirmed usage rights for the 12 selection photos. The first release shows the reviewed public Bosphoras observations for 21–23 December 2026. The API removes them at the earlier of the dated evidence expiry, cancellation cutoff and weekly rollover. A hotel without a valid offer is omitted. Production platform comparisons are disabled.

The bounded server-only [production probe](https://github.com/cihancacan/bosphoras/actions/runs/47818798646) returned package rows and no explicit public-display evidence in the inspected API rates. Because equivalent storefront pricing was not established, these API rows are not used for the release.

The optional confidential verified-rate feed remains the supported integration for continuous replenishment and does not call a paid endpoint. Connect an authorized source before relying on automatic replenishment. The catalog of reviewed public storefront observations is the finite launch fallback.

## 17 December 2026 — Thursday to Sunday selection

The rolling stay is now Thursday–Sunday, three nights, one room, two adults, two weeks ahead of the current week's Thursday. The weekly rollover remains Monday at midnight Istanbul. Public rates must match the new dates, three-night duration and occupancy; legacy two-night observations cannot be reused. The nightly reference is compared with the three-night average, and a crossed price requires same-offer evidence. Hotel cards remain visible without prices; when the API returns the stay window, the direct booking links preserve it. The verified feed reader remains the integration point; no automated supplier collection or paid endpoint is activated by this change. The public white-label selling price is the reference; API rows are eligible only when public permission and actual storefront equivalence are independently established.
