# Bosphoras Travel — implementation of the 25 December UX specification

Scope: preview-hotel-engine only. No changes to production settings, payments,
supplier account settings, markup, public-price floor, or Club membership rules.

Implemented in the preview:
- Entry recovery for expired or invalid stay links, including verified hotel/destination prefill.
- Compact search summary, account/booking/help navigation, localized language and currency controls.
- One continuous list, exact search result first and retained with a clear explanation if excluded by filters.
- One filter toolbar and responsive list / map layout, with page-scoped count and sorting.
- Map viewport, selection and result scroll restoration, explicit area search, compatible filter transfer, tile failure feedback.
- Photo placeholders, mapped room gallery priority, room-offer comparison, accurate incomplete/indicative pricing labels.
- Booking handoff recap, exact hotel detail URL, occupancy and supported meal-plan parameters. No prebook/offerId checkout.

Release checks still required:
1. Run the full Vercel build and browser acceptance scenarios on the preview.
2. Confirm actual WhiteLabel arrival parameters and rate/room/pension/terms. Never mark an exit as a confirmed booking.
3. Verify tile provider commercial usage and attribution and production mobile performance.
4. Club membership prices: require real account entitlements and authorized supplier offers. No fake discounts, no mandatory membership.
5. Next services: preserve currently working routes; only extend after hotel acceptance.

The public search API and production redirects remain gated by hotelEnginePreviewEnabled().

