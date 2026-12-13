// Existing public booking-support contacts, keyed by detected visitor country.
// Add future local numbers here; the inline assistance card remains hidden
// when no contact is configured for that country.
export const travelSupportPhones: Readonly<Partial<Record<string, { number: string; href: string }>>> = {
  TR: { number: '+90 546 769 99 96', href: 'https://wa.me/905467699996' },
  US: { number: '+1 315 239 0836', href: 'tel:+13152390836' },
  GB: { number: '+44 20 4630 0278', href: 'tel:+442046300278' },
};
