/** Presentation-only integration with the currently deployed LiteAPI SDK.
 * Never mutate booking selections, dates, guest counts or supplier IDs. */
export function enhanceMobileHotelFields(root: HTMLElement) {
  // SDK 1.0 mounts a Vue root whose public proxy exposes its date column count.
  // Guard this optional enhancement: a future SDK may stop exposing the value.
  type CalendarProxy = { dateColumns?: number };
  const mounted = root as HTMLElement & { _vnode?: { component?: { proxy?: CalendarProxy } }; __vue_app__?: { _instance?: { proxy?: CalendarProxy } } };
  const proxy = mounted._vnode?.component?.proxy ?? mounted.__vue_app__?._instance?.proxy;
  if (proxy && typeof proxy.dateColumns === 'number') {
    try { proxy.dateColumns = 2; } catch { /* retain the working supplier calendar */ }
  }
  // The SDK attaches the guest click only to its icon and summary. Delegate
  // clicks in the empty padded field to that same summary, preserving controls.
  const first = root.querySelector<HTMLElement>('.field.first');
  if (first && !first.dataset.fullHitArea) {
    first.dataset.fullHitArea = 'true';
    first.addEventListener('click', event => {
      if (!(event.target instanceof Element) || event.target.closest('input,.simple-typeahead-list')) return;
      first.querySelector<HTMLInputElement>('input')?.focus();
    });
  }
  const guests = root.querySelector<HTMLElement>('.field.last');
  if (guests && !guests.dataset.fullHitArea) {
    guests.dataset.fullHitArea = 'true';
    guests.addEventListener('click', event => {
      if (event.target === guests) guests.querySelector<HTMLElement>(':scope > span')?.click();
    });
  }
}
