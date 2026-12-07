# Bosphoras Travel measurement — 7 December 2026

## Implemented boundary

This release measures Bosphoras page/landing visits and explicit intent up to departure for the supplier booking engine. It does not implement, generate or infer `sign_up`, `begin_checkout`, `purchase`, `registration_completed`, `checkout_started` or `order_created`. No booking/payment API is called. Static supplier `clientReference` values, links, prefill, currencies and languages are unchanged. No UTM, OpenAI click ID, GA linker or new identifier is forwarded to Nuitée.

| Bosphoras / GA4 event | Trigger | OpenAI event, when enabled |
| --- | --- | --- |
| bosphoras_page_view | Initial accepted page and SPA pathname change | Not forwarded separately |
| landing_view | Travel page view after consent | page_viewed |
| hotel_search_submit | Validated hotel form, once per request attempt | custom / hotel_search_submit |
| flight_search_submit | Validated flight form, once per departure attempt | custom / flight_search_submit |
| bosalgo_select_click | Existing Select availability link | custom / bosalgo_select_click |
| booking_engine_open | Supplier link click or successful validated search handoff | custom / booking_engine_open |

`booking_engine_open` records the departure action, not proof that Nuitée loaded or that a purchase happened. Search errors produce no engine-open event. Each action gets a random UUID. The same event ID is forwarded to the server. OpenAI uses only CAPI in this release: no browser Pixel and no automatic advanced matching. Reuse the same ID for any future retries or dual browser/server integration; OpenAI deduplicates on pixel, event name and ID. There is no browser purchase path or webhook route that could double-report an order.

## Consent and minimization

All optional measurement is denied initially worldwide. Google and Crisp scripts are absent before consent. Analytics, advertising measurement and support chat are independent choices; accept and reject have equal prominence. Consent is recorded in a host cookie for 180 days and can be changed through the persistent privacy button, with ten-language text. The choice is not shared with the supplier domain. Global Privacy Control disables advertising; Do Not Track disables analytics and advertising. Revocation purges attribution and known measurement cookies and reloads the document to stop loaded runtimes. No rejected historical actions are replayed.

Analytics forwards only allowlisted enum-like action attributes and safe campaign tokens. No names, email hashes, phone numbers, traveler counts/ages, travel dates, itinerary, free search terms, booking references, full query strings, fragments or full referrers are sent by the application event layer. Google and other loaded providers still necessarily receive network metadata such as IP addresses under their own policies. Google advertising user data and personalization remain denied. Google Signals and enhanced conversions are disabled in the application config. GA cookies are limited to 180 days without renewal by this config. This does not change GA property-side retention settings.

After relevant consent only, `utm_source`, `utm_medium`, `utm_campaign`, `utm_id` and `utm_content` are validated, stored in session storage, and mapped to Google's `campaign_*` fields. `utm_term` is intentionally dropped. OpenAI's original opaque `oppref` is retained only with advertising consent in the same tab's session storage (bounded expiry 30 days). Nothing is persisted for attribution before consent. Oppref is sent only to the same-origin server/CAPI when enabled. It is never copied into booking links. No fingerprint, geolocation enrichment, IP/UA forwarding, email hashing or customer matching is used by our CAPI adapter.

## Account and access audit

- Ads Manager account resolved by exact name Bosphoras in the current session. The conversion-source list and event-setting list both returned empty. No Ads Manager state or campaign field was changed.
- Repository baseline: `main` at `921b1eb3e8dd2ee8c2edfcbf0661c4aaab4eb067`.
- Production Vercel project Bosphoras and custom domains were confirmed. Environment-variable inventory returned HTTP 403; mapped CLI fallback found no existing credentials. No secret was retrieved or printed.
- Public Bosphoras root layout used GA4 `G-LV3SEJ5QM2` and Google Ads `AW-16763381648`, with no consent gate. Crisp was also unconditional. These scripts now require the relevant choice.
- Public `booking.bosphoras.com` HTML contained a different GA4 ID, `G-H8BDP34VLY`. This is evidence of an ID in public code, not proof of property ownership, permissions, consent behavior or received events. No GTM ID or OpenAI Pixel marker was found in the inspected HTML; client-injected configuration could differ.
- No connected Nuitée administration interface or browser session was available. No configuration changes were made to the white label.

## Activate OpenAI measurement — access still required

The Ads Manager connector exposes conversion inventory/diagnostics but no source creation, CAPI key provisioning or installation action. Its measurement playbook explicitly excludes configuring those through the connector. Therefore this release does not create a source through an unsupported route and does not invent a pixel ID.

In **Bosphoras only**, an account administrator must create one web source in Ads Manager → Conversions and provision its CAPI key. Store these in the existing Bosphoras Vercel project as server-only variables:

- `OPENAI_PIXEL_ID`: actual returned Pixel ID, not the data-source internal ID.
- `OPENAI_CONVERSIONS_API_KEY`: secret CAPI key for the same account; never a `NEXT_PUBLIC_*` variable.
- `OPENAI_MEASUREMENT_ENABLED=true`: only after validate-only testing and confirming the account/source.

A redeploy is necessary. `/api/travel/measurement` GET reports only `{enabled:boolean}`; no identifier or secret is returned. POST accepts the five allowlisted events, a UUID, a recent timestamp and optional original `oppref`. It rejects unconsented, cross-origin, oversized, stale, arbitrary-field and purchase/checkout/registration requests. The server enforces a two-second provider timeout and sends `opt_out:true`. It never forwards client IP, UA or raw provider responses to the browser or logs.

Before activation use CAPI `validate_only:true` with a non-purchase intent event, then observe consented intent events in the Bosphoras source's Event Stream. Validation-only events are not stored. The current release has no confirmed OpenAI reception because there is no provisioned source/key. An `accepted_by_provider` response means HTTP acceptance, not attribution or campaign conversion credit.

No conversion event setting is attached to the campaign. An administrator can later create and attach reporting settings for explicitly agreed events while preserving the existing campaign objective, budget (15 €/day), bidding, targeting and ads. Do not treat an upper-funnel event as a sale, and do not change optimization to it. Purchase reporting remains blocked until the supplier return is verified.

## GA4 administration checks still required

Verify Editor access to `G-LV3SEJ5QM2`. The application emits `bosphoras_page_view` rather than `page_view`, so a property-side automatic page view cannot duplicate the same custom event. Use `bosphoras_page_view` for this funnel. In Web stream → Enhanced Measurement, audit automatic page changes based on browser history before interpreting the separate native `page_view` totals. Google's documentation states that `send_page_view:false` alone does not disable that property setting. Also audit/disable automatic form interactions and site-search collection if enabled, verify Google Signals/user-provided-data settings and property-side retention. Without that access, application-emitted event tests do not establish property-side duplicate-free receipt or privacy settings. Do not combine custom Bosphoras page/landing views and native automatic page views as purchases or independent customers.

For cross-domain measurement, first verify ownership and consent controls on the white label and choose one GA4 property/stream strategy. Do not simply copy the supplier GA ID or append `_gl` to links. The supplier's different current GA4 ID is not joined by this change.

## Nuitée booking return — deliberately blocked

Nuitée documents Google Tag Manager configuration in White Label settings, plus `clientReference` and hotel/flight booking webhooks. These capabilities are not proof they are enabled or permitted for this specific project.

Required next access/evidence:

1. Nuitée Connect **Bosphoras production white-label project** administration, settings for Google Tag Manager and Developer tools → Webhooks, plus permission to instrument the storefront and read booking lifecycle results.
2. Confirm the existing GA4 property's ownership and actual dataLayer events with Nuitée. Synchronize independent consent choices and withdrawal; no cross-domain event or customer link before consent.
3. Register separate production/sandbox HTTPS endpoints only once a minimal durable consent/attribution and idempotency store is available. Keep a random `clientReference` mapped to consent and attribution server-side; retain no customer identity. Its mapping must support revocation and expiry. Existing static references are unsuitable for per-visitor purchase attribution.
4. Ask Nuitée support to enable signing for the exact endpoint and environment and provide the endpoint secret securely. The documented signature is **SHA-512(raw body + shared secret + X-Request-Timestamp)**, despite the dashboard's HMAC label; do not implement a guessed HMAC-SHA256 algorithm. Verify raw bytes, bounded timestamp and constant-time comparison before parsing. Dashboard test samples are unsigned and sandbox-only, so cannot prove production signature verification. Never enable an unsigned fallback in production.
5. Confirm the actual hotel/flight payload schema and server-side booking status/real gross amount/currency. A prebook is not proof the customer began payment; only verified checkout lifecycle may emit begin_checkout. Only a confirmed, non-sandbox order may emit purchase/order_created. Payment failures, pending bookings, redirect parameters and arbitrary browser posts must never generate a sale.
6. Use an atomic unique key for provider event ID and a stable order-level conversion ID across retries, a durable delivery outbox, real ISO-4217 currency minor units for OpenAI and major units for GA4. Confirm no duplicate producer in supplier GTM. Handle revocation, retries, booking updates/cancellations and test/production separation before enabling purchases.

No live purchase, paid test, new service, webhook or storage provisioning was performed.

## Official references checked

- OpenAI Measurement Pixel: https://developers.openai.com/ads/measurement-pixel
- OpenAI CAPI: https://developers.openai.com/ads/conversions-api
- OpenAI supported events: https://developers.openai.com/ads/supported-events
- OpenAI source/settings/campaign setup: https://developers.openai.com/ads/conversion-tracking
- OpenAI reporting: https://help.openai.com/en/articles/20001214-measure-results
- Google consent: https://developers.google.com/tag-platform/security/guides/consent
- Google page views and Enhanced Measurement: https://developers.google.com/analytics/devguides/collection/ga4/views
- Google campaign configuration: https://developers.google.com/analytics/devguides/collection/ga4/reference/config
- Nuitée White Label configuration: https://docs.nuitee.com/docs/configuring-your-liteapi-powered-white-label-booking-site
- Nuitée supported deep links: https://docs.nuitee.com/docs/deeplinking-to-whitelabel
- Nuitée webhooks and signing: https://docs.nuitee.com/docs/using-liteapi-webhooks

## Verification commands

`node -r ./scripts/register-ts.cjs --test scripts/check-travel-measurement.cjs`

Also run typecheck, repository prebuild, production build, member/newsletter/Select tests and browser tests for no choice, rejection, category choices, withdrawal, redacted URLs, UTM preservation and navigation. Browser tests with intercepted provider requests prove application behavior only; they do not prove actual provider ingestion. Inspect real provider receipt separately after the necessary account access is restored.

## Follow-up verification — 7 December 2026

The production status endpoint returned `{"enabled":true}`. The Bosphoras web source named “Bosphoras Travel — site et réservations” was confirmed in Ads Manager. No conversion settings were returned and the most recent 15-minute event sample was empty; this does not establish that no event has ever been received. The measurement connection is configured but ingestion and attribution remain unverified. The connected GA4 account list did not contain Bosphoras. Do not change the campaign objective or attach a purchase conversion until supplier events have been validated.

A fixed-vocabulary runtime diagnostic is added for real, consented, allowlisted requests: `[travel-measurement] accepted_by_provider`, `provider_rejected` (HTTP status only) and `delivery_failed`. These logs contain the allowed event name only, never click references, identifiers, customer details or provider responses. They measure transport outcomes, not unique users or attributed purchases. No synthetic production conversion is sent. The one-shot validation script may be run in a trusted shell with the existing server-side environment; it always uses validate_only, no user identifiers, and does not store events. Never paste API credentials into chat or run the script in a browser.

Manual handoff: create/reuse a Web GTM container for booking.bosphoras.com; do not publish duplicate Google tags until Nuitée confirms the existing GA4 stream and consent behavior. Ask Nuitée for the exact confirmation event/dataLayer schema, gross amount/currency, supported attribution/deep-link fields and signed booking webhook access. Existing checkout instrumentation must be audited before enabling purchases.
