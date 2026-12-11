/* The standalone study stays native; only its same-origin office iframe opts in. */
(() => {
  if (window.parent === window || new URLSearchParams(window.location.search).get('office') !== '1') return;

  const origin = window.location.origin;
  if (origin === 'null') return;
  try {
    if (window.parent.location.origin !== origin) return;
  } catch {
    return;
  }

  // The parent reader already provides its own return bar.
  document.querySelector('[data-office-home-bar]')?.remove();

  const send = (type) => window.parent.postMessage({ type }, origin);

  const isLocalAnchor = (url) => url.origin === origin
    && url.pathname === window.location.pathname
    && url.search === window.location.search && url.href.includes('#');

  // Child-frame navigations share the browser's joint history with the office.
  // Keep section changes in the current entry so one Back still closes Body.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const anchor = event.target?.closest?.('a[href]');
    if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return;
    const url = new URL(anchor.href, window.location.href);
    if (!isLocalAnchor(url)) return;
    event.preventDefault();
    window.history.replaceState(window.history.state, '', url.href);
    let id;
    try {
      id = decodeURIComponent(url.hash.slice(1));
    } catch {
      id = url.hash.slice(1);
    }
    const target = id ? document.getElementById(id) : document.body;
    if (!target) return;
    target.scrollIntoView({ block: 'start' });
    const temporaryTabIndex = !target.hasAttribute('tabindex') && target.tabIndex < 0;
    if (temporaryTabIndex) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    if (temporaryTabIndex) {
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
  });

  // Native downloads keep their semantics; explicit targets stay intact.
  for (const anchor of document.querySelectorAll('a[href]')) {
    const url = new URL(anchor.href, window.location.href);
    if (isLocalAnchor(url) || anchor.hasAttribute('download') || anchor.hasAttribute('target')) continue;
    anchor.target = '_blank';
    anchor.relList.add('noopener');
  }

  const focusable = [
    'a[href]', 'area[href]', 'button', 'input:not([type="hidden"])',
    'select', 'textarea', 'summary', '[tabindex]', '[contenteditable="true"]'
  ].join(',');

  function tabStops() {
    return [...document.querySelectorAll(focusable)]
      .filter((element) => {
        if (element.tabIndex < 0 || element.matches(':disabled') || element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        const style = window.getComputedStyle(element);
        return element.getClientRects().length > 0 && style.visibility !== 'hidden' && style.visibility !== 'collapse';
      })
      // Respect positive tabindex order, followed by the normal DOM order.
      .sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
  }

  document.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      send('arich-office-back');
      return;
    }
    if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
    const stops = tabStops();
    const boundary = event.shiftKey ? stops[0] : stops[stops.length - 1];
    if (boundary && document.activeElement === boundary) {
      event.preventDefault();
      send('arich-office-focus-back');
    }
  });
})();
