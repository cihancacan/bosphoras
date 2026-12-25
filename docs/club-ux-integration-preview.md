# Club / hotel engine integration preview

Branch preview-club-ux-20261225 combines the hotel engine changes with main's Club code. The original supplier guard remains unchanged. /travel/club-preview is a Vercel preview-only fixture with fictional price pairs. It does not call Stripe, Supabase or Nuitée. The map uses its existing tile source when opened. The actual hotel engine uses shared pricing markup but receives no member quote yet: the member API explicitly reports hotelBenefitAvailable=false.

No sale, margin, tax, supplier floor, entitlement, database or webhook setting is changed. To launch an actual two-price comparison, verify a bookable matching pair and supplier approval for its audience on the server, then pass only the verified visible amount to HotelPriceBlock. Never serialize private quotes for visitors. Do not use the fixture data outside the fixture route.

The Club preview simplifies navigation and login intent, stores basic search context in session storage and keeps existing account / billing controls. Full checkout return reconciliation, live authenticated member pricing, map state following a full page navigation and complete locale testing remain separate validation tasks.
