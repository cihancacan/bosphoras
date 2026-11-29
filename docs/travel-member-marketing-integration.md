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
