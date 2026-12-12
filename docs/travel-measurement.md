# Bosphoras Travel measurement — 8 December 2026

## Operational boundary

The main site measures consented visits, hotel/flight searches, Select clicks and departures. OpenAI CAPI is active. Actual source reception was verified with six non-purchase QA intent events on 7 December. These are test actions, not customer bookings, attributed conversions or revenue.

The existing campaign **Bosphoras – Worldwide Hotels** remains active with Clicks objective, click bidding/billing, EUR 15/day and its saved countries/ads. No optimization change is authorized. Source reception does not prove campaign attribution or ROAS. No purchase is inferred from a click, search, URL or page.

| Main-site/GA4 event | Trigger | OpenAI CAPI |
| --- | --- | --- |
| bosphoras_page_view | Accepted initial page or SPA pathname change | Not sent separately |
| landing_view | Travel page after consent | page_viewed |
| hotel_search_submit | Validated hotel search attempt | custom / hotel_search_submit |
| flight_search_submit | Validated flight departure attempt | custom / flight_search_submit |
| bosalgo_select_click | Select availability action | custom / bosalgo_select_click |
| booking_engine_open | Supplier link/departure | custom / booking_engine_open |

UUID event IDs are created per action and preserved across the same browser-to-server send. CAPI is the only OpenAI transport: no OpenAI browser SDK, automatic matching, email hashes, IP/UA forwarding or fingerprinting. There is no second browser purchase producer.

## Consent and minimization

Analytics and advertising default denied and remain separate. Crisp support is loaded independently of these choices; workspace Total Privacy Mode must remain enabled so the chat session starts only when opened by the visitor. The legacy support boolean is retained for cookie compatibility only. Travel retains its footer preferences link; other pages use an inline end-of-page preferences control instead of a floating button. The shared consent notice and preferences are available in ten languages. No optional measurement tags or historical replay before consent. GPC disables ads; DNT disables analytics and ads. Main-site consent is a host cookie, valid 180 days; it is not assumed to cover Nuitée.

Withdrawal clears attribution and known analytics/ad cookies, requests deletion of private attribution sessions and reloads to stop loaded runtimes. Deletion uses a same-origin authenticated endpoint and an HttpOnly access cookie. Future supplier purchase activation must verify withdrawal from both domains and successful deletion/retry behavior, including network failures. The supplier return remains disabled in the meantime.

Application events exclude names, email/phone, itinerary, traveler ages/counts, travel dates, free text, full URLs/referrers and payment details. Google necessarily receives connection metadata when its consented scripts load. Application config denies advertising user data/personalization, Signals and enhanced conversions; GA cookies expire after 180 days without renewal by this config.

Only validated utm_source/medium/campaign/id/content are kept in tab session storage after analytics consent and mapped to campaign_* Google fields; utm_term is discarded. Original opaque oppref is kept only after ad consent, bounded to 30 days, and sent only to our server/OpenAI. No arbitrary UTM, oppref or GA linker is appended to suppliers.

## Actual accounts and settings

- Exact Ads account: Bosphoras. Source **Bosphoras Travel — site et réservations**, pixel **7y1Zw23yQr56hzgTTAjje3**, created with user-approved conversion terms. One server key is saved as a Vercel Production Secret. Source inventory confirmed again 8 December. Four custom reporting settings were subsequently created and attached after explicit user confirmation: Recherche hôtel — intention, Recherche vol — intention, BosAlgo Select — intention, Départ moteur — intention. Read-back confirms the same Clicks objective, billing, bidding, countries and EUR 15/day. Click/view windows: 30 days/1 day. Page views remain source diagnostics, not a sales goal. The UI disclosed account Automatic Advanced Matching activation on event creation; no browser SDK or matching identifiers are installed/sent, and every CAPI event retains opt_out:true.
- Production variables: OPENAI_PIXEL_ID, OPENAI_CONVERSIONS_API_KEY, OPENAI_MEASUREMENT_ENABLED=true. Validate-only request returned HTTP 200. A subsequent production redeploy enabled real consented intent traffic. GET /api/travel/measurement exposes enabled only.
- GA4: G-LV3SEJ5QM2, property 536820744, web stream 14843324666, loaded directly after analytics consent. The user clarified that Google Ads is not in use: the legacy AW-16763381648 tag is removed from active loading, Google ad storage remains denied, and advertising-only consent loads no Google script. OpenAI CAPI is independent. Do not also install the GTM Google tag on www.
- Actual Google collect HTTP 204 was observed for page, landing, Select and departure actions. This proves transport, not processed reports or attributed sales.
- GA4 Enhanced Measurement: automatic site search, form interaction, outbound clicks and history page changes were disabled in the account UI on 7 December. Scroll/video/download settings were preserved. Email redaction was already enabled. On 8 December, URL redaction was saved for 30 explicit keys (click/reference/customer/token/itinerary fields and utm_term). It applies to Google URL event fields, not arbitrary event objects. The Google tag configuration version 2 was published with exact unwanted-referral exclusions for booking.bosphoras.com and bosphoras.nuitee.link; no cross-domain linker or new tag was published. Custom bosphoras_page_view is separate from native page_view; do not sum these as independent visitors.
- Nuitée Connect Production project booking.bosphoras.com is accessible. Storefront settings confirm the existing **GTM-PXDC36QV**. Custom JavaScript remains unset; existing supplier CSS is preserved.
- Tag Assistant successfully connected to that GTM container on 8 December. Observed supplier events include landing_page_view and $pageview. The landing payload includes full page URL/query and rawProperties; never forward that object wholesale.
- In that existing browser session Tag Assistant showed default Google consent as granted. Clicking the supplier footer preferences link did not expose a working refusal dialog in this test. This does not establish the state for a fresh visitor or a valid shared consent. Supplier refusal/acceptance/revocation must be verified before publishing our booking tag.
- The manually prepared **GA4 - Bosphoras Booking** Google tag was saved in the existing GTM workspace with additional analytics_storage consent required. It remains a paused draft; not a proven cross-domain setup. The pause state was verified in GTM, so it cannot fire if accidentally published before validation. It must also receive hostname restriction, URL minimization and verified supplier consent triggers before publication. Native Google consent alone is not sufficient evidence of the user's choice.
- Public booking HTML previously contained supplier GA4 G-H8BDP34VLY. Ownership/purpose is unconfirmed. It has not been removed or replaced. Ask Nuitée to identify it and any duplicate purchase producers.

## Private attribution and supplier handoff

After relevant consent, normal same-tab links to booking.bosphoras.com and hotel/flight search handoffs can request a new random bp_UUID clientReference per flow. It replaces the existing static clientReference only on that documented supplier field. All other prefill parameters, locale, currency, dates and redirects are preserved. No oppref is forwarded. Modifier/new-tab/download link behavior is preserved and is not yet linked by this asynchronous adapter. Third-party domains and bosphoras.nuitee.link are not decorated.

The optional handoff request has a 1.5-second timeout and falls back to the original working URL if unavailable. No consent means no storage request or new reference. Supplier propagation into the actual confirmed booking must still be verified; do not assume a listing parameter guarantees a completed-order match.

Existing Supabase project Bosphoras Property Desk contains a private travel_measurement schema with RLS on sessions, webhook_receipts and outbox. A dedicated backend login has CRUD privileges only on these three tables; audit found zero other readable/writable application tables. anon/authenticated cannot read them. No newsletter credentials or data permissions were reused. TLS certificate verification is mandatory; the existing same-project CA certificate may be reused, never the newsletter login. DB URL and the future webhook authentication token are Vercel Production Secrets after explicit user approval, never client variables.

Only SHA-256 references/access tokens/order/event IDs, consent flags, optional consented oppref and confirmed monetary values are stored. No raw webhook, guest, holder or payment record is stored. Sessions expire after 30 days; cleanup runs when new sessions are created. Receipt retention is 60 days. With no traffic physical deletion waits until the next cleanup; scheduled expiry cleanup remains a future operational improvement. Revocation deletes sessions and cascades their outbox rows.

## Signed webhook: prepared, purchases OFF

Production URL: https://www.bosphoras.com/api/travel/nuitee-webhook

The handler fails closed unless NUITEE_WEBHOOK_SIGNING_SECRET, NUITEE_WEBHOOK_AUTH_TOKEN, a verified storage connection and NUITEE_PURCHASE_VERIFIED=true are present. The purchase flag is deliberately unset. No live unsigned acceptance or fabricated purchase test is permitted.

Nuitée documents SHA-512(raw bytes + endpoint secret + X-Request-Timestamp), despite the UI's HMAC label. The handler verifies the token, 128KB body bound, exact raw bytes, five-minute timestamp window and constant-time signature before parsing. Dashboard samples are sandbox:true and unsigned; they cannot establish signed production delivery. Signing must be activated by Nuitée support for the exact production endpoint and its per-endpoint secret supplied securely. The user declined sending a support request on 8 December; none was sent. This dependency remains unresolved.

The hotel parser accepts only non-sandbox booking.book, CONFIRMED status, a bp_UUID clientReference, recent createdAt and safe ISO currency amounts. It validates post-voucher selling value against price minus voucher; minor units follow currency precision. It hashes provider/order IDs and uses one stable order conversion ID across delivery retries. Unique order_hash prevents booking duplicates. A leased durable outbox retries the same OpenAI event ID through supplier retry deliveries. No raw provider response is logged.

Both original main-site consent and separately verified booking consent are required. Booking consent integration is NOT installed: booking_analytics and booking_advertising remain false by default. Therefore even a signed booking cannot currently become an advertising sale. The storage helper for this future integration is not a public grant endpoint. No browser-provided amount or status is trusted.

Flight confirmed/ticketed payloads, checkout, signup, cancellation, refund, GA4/Google Ads purchase return, commission and margin are not verified or enabled. A hotel prebook is not begin_checkout. A flight pending state is not a sale. No GA4 Measurement Protocol secret or Google Ads conversion action has been fabricated. Future GA4 delivery needs one deduplicated producer and transaction ID; the read helper alone is not a delivery integration.

Before purchase activation: receive secure signing setup and actual supported schemas from Nuitée, verify consent/withdrawal in both directions, verify clientReference continuity, use a genuine signed sandbox delivery without real charge, establish correct confirmed value and commission semantics, test duplicate/retry/replay behavior, and check supplier native tags for duplicate producers. Only then enable the flag and attach verified purchase reporting without changing campaign optimization.

## Verification and limits

- TypeScript and protocol/consent/transport tests cover invalid signature/raw-byte mutation/stale timestamps, pending/sandbox/flight rejection, currency precision/voucher amount, stable order ID, cross-origin/no-consent/PII-field rejection and handoff fallback/prefill/no click-ID forwarding.
- SQL transaction fixtures (rolled back) verified unique order suppression and deletion cascade. Privilege/RLS inventory verified separately. No real booking or purchase was created.
- Supabase security advisors reported no new travel_measurement issue; pre-existing public SECURITY DEFINER and Auth password notices are outside this tracking change.
- Hosted preview build succeeded; mobile (390px) and desktop (1440px) checks passed for footer-only controls, no pre-consent tracking, analytics-only choice, UTM redaction, per-flow reference/prefill, no oppref forwarding, withdrawal and unsigned-webhook rejection. Preview error/fatal log query returned no records. The browser attribution response was mocked because Production Secrets are intentionally absent in Preview; actual production storage was then verified: no-consent POST 403; consented POST 201 with secure HttpOnly parent-domain cookie; persisted category flags correct and no click/GA identifier for analytics-only fixture; DELETE 200 and SQL confirmed the fixture removed. No booking was created.
- Integration commands: node -r ./scripts/register-ts.cjs --test scripts/check-travel-measurement.cjs scripts/check-booking-measurement.cjs; npm run typecheck; repository build checks; preview/browser verification before production.
- An empty recent 15-minute Ads sample does not mean no historical receipt. Provider HTTP acceptance is not attribution. Without genuine confirmed orders and commission/cost data, CPA, ROAS and net profitability are unavailable, not zero.

## Official references

- https://developers.openai.com/ads/measurement-pixel
- https://developers.openai.com/ads/conversions-api
- https://developers.openai.com/ads/supported-events
- https://developers.openai.com/ads/conversion-tracking
- https://developers.google.com/tag-platform/security/guides/consent
- https://developers.google.com/analytics/devguides/collection/ga4/views
- https://docs.nuitee.com/docs/configuring-your-liteapi-powered-white-label-booking-site
- https://docs.nuitee.com/docs/deeplinking-to-whitelabel
- https://docs.nuitee.com/docs/using-liteapi-webhooks
- https://docs.nuitee.com/reference/post_rates-book

## Final publication notes

Production main 71dbc5ffb68e67d43f7cc640f519864c8c5344a8 deployed READY as dpl_7WeXkcDSNNqywDXZvy8fVmyChrzP. Source EQS is unavailable (not a zero score); separate coverage diagnostics show no email/phone/external ID/IP/UA supplied by this integration. Recent event sample may be empty while daily reception remains visible. A follow-up retention fix prevents ordinary events from extending an existing tab attribution expiry.

Google Ads account selection was checked under the two relevant signed-in profiles; no Bosphoras-named account was listed. AW-16763381648 alone does not establish which customer account/action owns it. No Google Ads conversion action was created or asserted received. The user subsequently clarified Google Ads is not in use; its setup is excluded for now and no new account/action is created. No subscription was purchased when a secondary reporting connector reported subscription_required.

The supplier webhook is deployed but not registered or activated in Nuitée: its signing secret and the consent/callback integration are unresolved, and the user declined support contact. The booking GTM draft is not published. No registration/checkout/purchase/cancellation/refund or commission/margin return is operational.

## Final reception verification — 8 December

Application release a93b4b0ee3f22a85668955d23572cb8f29af507a was READY in production as dpl_GVgz8ZNt2Sm5ZbbMBZDCt94Tk3fV. A fresh advertising-only QA landing view (no oppref and no goal action) returned provider acceptance HTTP 202, loaded zero Google requests, produced one fixed-vocabulary acceptance log, and the recent OpenAI source sample contained page_viewed via server_to_server. The diagnostic sample does not expose the event ID; no attributed conversion or revenue is claimed.

Tag Assistant on the main site showed one bosphoras_page_view and one landing_view sent to G-LV3SEJ5QM2. GA4 DebugView confirmed one of each plus one session_start; no duplicate was observed in that controlled visit. This verifies main-site receipt, not supplier ecommerce or complete cross-domain attribution. No live purchase was generated.
