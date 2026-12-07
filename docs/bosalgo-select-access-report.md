# BosAlgo Select / Compare — preview access report

Checked 7 December 2026. Branch: `preview/bosalgo-select-compare`. No production release, booking, purchase, price-index request or recurring refresh was performed.

## Nuitée access

The existing repository workflow references `NUITEE_API_KEY`. The one-shot server audit on commit `8005deaa7c4a5b7f5a1d143ced0b43b537175cfe` confirmed that it was **not available to the runner**. No authenticated supplier request was therefore made, and Public Price Enrichment rights remain unverified. The owner has been shown the existing Production PRIVATE key page at https://connect.nuitee.com/apikeys/ and the repository secret setup. No key has been revealed or copied by the agent.

Evidence: https://github.com/cihancacan/bosphoras/actions/runs/47789741119 . The script can be run again server-side after the owner configures the existing secret. It uses only `/data/hotels`, `/data/hotel` and one bounded `/hotels/rates` request. It never books/prebooks, changes markup, activates add-ons, calls Price Index, stores raw rate responses or prints credentials.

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

The seven IDs below are historical repository matches, **not new API verification**. The other five stay unresolved; no homonym is substituted.

| Hotel | Existing Nuitée ID | Existing exact-property photo |
|---|---|---|
| Marina Bay Sands | lp52e1e | Yes |
| Burj Al Arab | Unresolved | No |
| Bellagio | lp1d30e | Yes |
| Atlantis The Royal | lp6556acf7 | Yes |
| Ritz Paris | Unresolved | No |
| The Plaza New York | Unresolved | No |
| The Peninsula Istanbul | lp6558f17c | Yes |
| The Savoy London | lp2a32f | Yes |
| Soneva Jani | lp9218d | Yes |
| The Beverly Hills Hotel | lp1e498 | Yes |
| Fontainebleau Miami Beach | Unresolved | No |
| Maxx Royal Belek | Unresolved | No |

Fontainebleau Las Vegas, Maxx Royal Kemer/Bodrum, other Ritz hotels and other Peninsula hotels are deliberately excluded as matches. Five cards use a neutral monogram, never a photograph of another property. Seven photos reuse the repository's exact-property files. Existing private-preview photo rights restrictions remain; production enablement requires review.

## Preview behavior and comparison gate

- The section appears immediately after reassurance in the existing booking homepage, with 4 desktop / 2 mobile cards, all 12 hotels, ten complete locale dictionaries and Arabic RTL.
- Known hotel IDs link directly to that property on `booking.bosphoras.com`; unresolved hotels link to the existing booking search homepage without invented IDs.
- No price or competitor claim is currently released: the reviewed server snapshot has no authorizations and no quotes. Failure, timeout and unavailable credentials keep the editorial fallback.
- The server gate requires exact hotel/room mapping, dates, room occupancy and child ages, board, bed, view, currency, nationality/market, payment and complete cancellation schedule. Mandatory taxes/fees must be included, the rate must permit public display, and the selling floor must be respected. Missing/unknown data suppresses comparisons.
- Authorized quotes must be under 15 minutes old, unexpired, no more than 5 minutes apart, and within source permission expiry. The lowest eligible comparator is used. A competitor that is cheaper produces no positive saving claim.
- Displayed amounts would be whole-stay totals with dates, occupancy, conditions and verification time. Booking links preserve dates, currency and occupancy. They do not promise that an observed room is held for checkout.
- No supplier call occurs on page view. The endpoint reads reviewed server-only data and emits only filtered display fields with `no-store`; client timers remove expired prices. There is no public quote-ingestion endpoint and no scheduled updater.
- Both section and endpoint are limited to Preview/development. Production remains disabled even if this branch is later merged without an explicit activation change.

## Checks

48 comparison/fallback/localization/link checks passed, plus 17 existing member-routing/search-handoff/occupancy regression checks. Full TypeScript check passed. Visual desktop/mobile and Vercel preview checks are recorded in the final handoff after deployment.

## Remaining before real comparison activation

Make the existing API credential available server-side; rerun identity/access audit; establish per-source display authorization; obtain room-level comparable public observations and public Bosphoras selling rates; review photos for public commercial reuse; test actual authorized prices and freshness end to end. Until those prerequisites are met, keep the no-price fallback. Production needs owner validation.
