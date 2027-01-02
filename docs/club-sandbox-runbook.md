# Club Sandbox verification runbook

Scope: `preview-club-ux-20261225` only. Never promote this test deployment to production. Do not change the public hotel markup or use live Stripe credentials for these tests.

## Isolation
- Use the existing Bosphoras Supabase project, but only the private `club_sandbox` schema for Club test commerce. Keep the production `public.club_runtime_gate` closed.
- Use `club_sandbox_login` with the narrow runtime role and verified TLS; do not supply a Supabase service-role secret to the shared Preview.
- Shared authentication is allowlisted to an existing, confirmed account approved for testing. Signup stays disabled; never change the existing user's role, password, or confirmation state.
- Scope `CLUB_TEST_*` variables exclusively to the named Preview branch. Store keys and connection information in Vercel secrets, never source code or logs. Stripe key must be test-mode and restricted; webhook signing secret must belong to the Sandbox destination.

## Preflight
1. Verify the latest Preview is Ready and matches this branch.
2. Before opening test sales, verify the production and Sandbox gates are both closed. Inspect the Preview dashboard login form and confirm that no signup flow is offered.
3. Configure a dedicated Stripe Sandbox snapshot-event destination for `POST /api/club/stripe/webhook`. Events: `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded`.
4. Keep deployment protection on. Restrict temporary webhook ingress to this exact preview; use a short-lived scoped link when supported. Treat a Stripe 3xx, 401, or 403 as a delivery failure, not a successful webhook. Do not silently widen access to other preview or production deployments to resolve it.
5. Verify that invalid or missing webhook signatures do not authorize any payment. Only then enable the test destination and temporarily open Sandbox sales.

## End-to-end acceptance
- Sign in with the approved existing identity. Verify the server recognizes free status and that no Property Desk writes occur.
- Begin from a valid hotel stay, join the Club using Stripe test payment details (never real payment), and verify the Checkout amount/currency matches the last server quote. The Preview uses a simulated one-time, 12-month membership, not a live recurring subscription.
- Confirm receipt of a signed, test-mode Stripe event, a paid Sandbox order, and an active Sandbox membership with a defined expiry date. A return redirect alone is not proof of payment.
- Verify restoration of the original stay and occupant details, renewed inventory/rates, and the eligible member price. Never present an expired offer as bookable.
- Verify cancellation before payment, duplicate/replayed events, and refund reconciliation using test mode only. Record actual outcomes; do not mark an unexecuted test as passed.

## Shutdown
- Close Sandbox sales immediately after the test; keep production registration and sales closed.
- Disable the dedicated Sandbox Stripe destination and revoke the temporary scoped URL access.
- Verify the production gate and production memberships/payments remain unchanged.
- Do not open production until supplier-backed Club eligibility/economics (including CUG entitlement), tax calculation/reconciliation, and the financial release have been explicitly approved.


### Hotel payment reconciliation (shared Sandbox only)
Apply `docs/club-sandbox-hotel-booking-ledger.sql` to the existing private `club_sandbox` schema before deploying the release. No new project or public role. The payment SDK secret is released only after a unique keyed payment fingerprint is recorded. An atomic one-time claim precedes Book; duplicate/expired/ambiguous attempts never retry Book and only look up the stable supplier client reference. Old prepared sessions must restart before paying. The ledger contains no guest information, raw payment identifiers, credentials or card data. This is per payment transaction, not a guarantee against separate payments for separate prepared sessions. Reconcile pending claims with Nuitée before any manual corrective action. Production remains disabled and requires its own hardened reconciliation and operational retention policy.
