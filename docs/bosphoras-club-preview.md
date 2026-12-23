# Bosphoras Club — Phase 1 / preview uniquement

- Existing repo: Next.js 13 App Router, Supabase and Stripe SDK already installed.
- New pages /club and /club/activate are isolated. French visual prototype and interactive theoretical simulator only. No payments, personal data, code validation, real member card, discount or booking side effects.
- No production deployment, environment changes, migrations, or commissions changes.
- The existing travel member routing and provider home remain unchanged.
- All Club pages are noindex until commercial readiness.

## Gates for functional version
1. Dedicated test Supabase project/isolated schema; reuse identity only after review. RLS, server auth, atomic single-use codes hashed with a server-side secret, manual external-code validation, audit, idempotent Stripe test webhooks, refund handling.
2. Verify Nuitée account entitlements for external-auth SSO, guest-linked vouchers and prebook/checkout. Docs: https://docs.nuitee.com/docs/single-sign-on-deep-link-guide ; https://docs.nuitee.com/docs/deeplinking-to-whitelabel ; https://docs.nuitee.com/docs/vouchers-api-guide ; https://docs.nuitee.com/docs/perks-and-promotions .
3. Vouchers can charge the account credit card; confirm funding, settlement, retail restrictions, guest binding, discount stacking, eligibility, revocation, booking/cancellation reconciliation. No reusable public code or discount until verified. Never trust a client-supplied member status.
4. Member and admin dashboards with actual data only, internationalization, test checkout and security checks. No public sales until real discount delivery and terms are validated.

## International pricing preview
Country header drives fixed psychological prices in main markets; other supported currencies use the existing validated exchange feed, rounded down commercially, with USD fallback on missing/stale data. No client currency selector. This is display pricing only, not a Stripe price or payment authorization. A real checkout must compute and lock the price server-side and validate currency availability before charging. Discount messaging describes the intended no-markup principle; actual supplier discount and exclusions still require validation.
