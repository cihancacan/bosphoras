'use client';

import { useCallback, useEffect, type RefObject } from 'react';

/** Keep the existing hotel SDK and flight input mounted while giving the mobile
 * keyboard its own search surface. No network or booking behavior is changed. */
export function useMobileTravelSearch(pageRef: RefObject<HTMLDivElement>) {
  const close = useCallback(() => {
    const page = pageRef.current;
    const active = document.activeElement;
    // The hotel SDK closes its date/guest overlay on the close button's outside click.
    if (page?.contains(active) && active instanceof HTMLElement) active.blur();
    page?.querySelector('[data-travel-search-focus]')?.removeAttribute('data-travel-search-focus');
    page?.removeAttribute('data-travel-search-editing');
  }, [pageRef]);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const media = window.matchMedia('(max-width: 1023px)');
    const viewport = window.visualViewport;
    let field: HTMLElement | null = null;
    let input: HTMLInputElement | null = null;
    let frame = 0;
    let blurTimer = 0;

    function reset() {
      field?.removeAttribute('data-travel-search-focus');
      page!.removeAttribute('data-travel-search-editing');
      field = null; input = null;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(blurTimer);
    }

    function layout() {
      if (!field || !media.matches || !field.isConnected || !page!.hasAttribute('data-travel-search-editing')) return;
      const top = viewport?.offsetTop ?? 0;
      const height = viewport?.height ?? window.innerHeight;
      page!.style.setProperty('--travel-vv-top', top + 'px');
      // Read after setting the new fixed field position (including iOS viewport panning).
      const resultsTop = Math.max(top + 78, field.getBoundingClientRect().bottom + 10);
      page!.style.setProperty('--travel-results-top', resultsTop + 'px');
      page!.style.setProperty('--travel-results-height', Math.max(0, Math.floor(top + height - resultsTop - 12)) + 'px');
    }

    function scheduleLayout() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(layout);
    }

    function onFocus(event: FocusEvent) {
      if (!media.matches || !(event.target instanceof HTMLInputElement)) return;
      const next = event.target.closest<HTMLElement>('[data-travel-airport-field], .field.first') ?? event.target.closest<HTMLElement>('.simple-typeahead');
      if (!next || !next.closest('#travel-service-panel')) return;
      if (!event.target.matches('[data-travel-airport-field] input, .search-input, .simple-typeahead input')) return;
      window.clearTimeout(blurTimer);
      if (field !== next) field?.removeAttribute('data-travel-search-focus');
      field = next; input = event.target;
      page!.style.setProperty('--travel-vv-top', (viewport?.offsetTop ?? 0) + 'px');
      field.setAttribute('data-travel-search-focus', '');
      page!.setAttribute('data-travel-search-editing', '');
      layout(); scheduleLayout();
    }

    function onBlur() {
      window.clearTimeout(blurTimer);
      // SDK options preserve focus on mousedown. A short grace period also lets
      // touch click selection finish before the surface is removed.
      blurTimer = window.setTimeout(() => {
        if (!field?.contains(document.activeElement)) reset();
      }, 160);
    }

    function onClick(event: MouseEvent) {
      if (!field || !(event.target instanceof Element)) return;
      if (!event.target.closest('.simple-typeahead-list-item, [data-travel-airport-results] [role="option"]')) return;
      // Let the supplier/React click handler commit the chosen destination first.
      window.setTimeout(() => { input?.blur(); reset(); }, 0);
    }

    function onKey(event: KeyboardEvent) {
      if (field && event.key === 'Escape') { input?.blur(); reset(); }
    }

    function onMedia() { if (!media.matches) reset(); else scheduleLayout(); }

    page.addEventListener('focusin', onFocus);
    page.addEventListener('focusout', onBlur);
    page.addEventListener('click', onClick);
    page.addEventListener('keydown', onKey);
    viewport?.addEventListener('resize', scheduleLayout);
    viewport?.addEventListener('scroll', scheduleLayout);
    window.addEventListener('resize', scheduleLayout);
    media.addEventListener('change', onMedia);
    return () => {
      reset();
      page.removeEventListener('focusin', onFocus);
      page.removeEventListener('focusout', onBlur);
      page.removeEventListener('click', onClick);
      page.removeEventListener('keydown', onKey);
      viewport?.removeEventListener('resize', scheduleLayout);
      viewport?.removeEventListener('scroll', scheduleLayout);
      window.removeEventListener('resize', scheduleLayout);
      media.removeEventListener('change', onMedia);
    };
  }, [pageRef]);
  return close;
}
