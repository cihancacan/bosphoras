# Bosphoras Travel — member entry and marketing integration

Initial preview: direct account-area entry to the existing verified supplier home with localized language and currency. It avoids a preliminary hotel search. It is not a verified direct sign-in route; the user may need to select login within the supplier home.

## Follow-up prerequisites
- Open the account-owned white-label dashboard at https://partners.wlbl.cloud/; verify Customer Login, actual login/registration/profile URLs or supported entry parameters, unified booking history and guest checkout; do not invent paths.
- Verify flight and activity entitlements and booking history; separate other suppliers.
- Confirm marketing sender branding, consent and unsubscribe handling, subscriber import/export/API, attribution, and contractual data responsibilities. No synchronization or marketing sends before verification.
- Bosphoras-owned newsletter: use an authenticated server endpoint and a private subscriber store, normalized email, locale, consent version/time, double opt-in and unsubscribe; rate limiting and anti-abuse; no account creation or data sharing as a side effect. Do not show an active form until its server-side delivery, privacy notice, confirmation and unsubscribe are tested.
- Custom domain booking.bosphoras.com: obtain exact DNS records from Settings > Domains, validate SSL, checkout, support, attribution and login persistence; no DNS changes in this preview.
- SSO is optional, requires authenticated Bosphoras identity and server-side signed requests; never create magic links using a bare email provided by an unverified user.

Sources: https://docs.liteapi.travel/docs/single-sign-on-deep-link-guide ; https://docs.liteapi.travel/docs/custom-domain-guide ; https://docs.liteapi.travel/docs/whitelabel-booking-site

## Prepared implementation (not activated)
- Member URLs: NEXT_PUBLIC_NUITEE_ACCOUNT_URL, NEXT_PUBLIC_NUITEE_LOGIN_URL, NEXT_PUBLIC_NUITEE_REGISTER_URL. Accept only verified Bosphoras supplier hosts. Default account link remains existing white-label home.
- Newsletter block and API are feature-gated. Apply docs/travel-newsletter-schema-review.sql only after reviewing target project and test environment, test RLS and rate limiting, set server-only TRAVEL_NEWSLETTER_SUPABASE_URL, TRAVEL_NEWSLETTER_SUPABASE_SECRET, TRAVEL_NEWSLETTER_RATE_SECRET (random), TRAVEL_NEWSLETTER_SMTP_HOST, TRAVEL_NEWSLETTER_SMTP_USER, TRAVEL_NEWSLETTER_SMTP_PASSWORD, TRAVEL_NEWSLETTER_FROM. SMTP configured for TLS port 465; confirm provider and sender before activation. Test on a controlled recipient only, set TRAVEL_NEWSLETTER_ENABLED=true and NEXT_PUBLIC_TRAVEL_NEWSLETTER_ENABLED=true only after complete end-to-end and privacy review. GET never confirms/unsubscribes; POST only, tokens are hashed, not logged. Build never sends mail. Campaign sending/one-click unsubscribe and consent export/retention remain separate launch gates. The existing unsubscribe URL is retained from the confirmation email; campaign sender must generate its own authorized unsubscribe workflow before sending offers.
- OVH hosts authoritative DNS (ns109.ovh.net, dns109.ovh.net). Add only exact records supplied by Nuitée, preserve root/www/MX/TXT, verify TLS and cross-service routing. Do not add booking domain to the Vercel app because it belongs to supplier hosting.
