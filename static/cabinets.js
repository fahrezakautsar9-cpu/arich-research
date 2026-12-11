(function () {
  const stageEl = document.getElementById('room-stage');
  const slots = Array.from(document.querySelectorAll('.cabinet-slot'));
  const motionBtn = document.getElementById('reduce-motion-toggle');
  if (!stageEl || !slots.length) return;

  const REDUCE_KEY = 'arich_reduce_motion';
  const NAV_KEY = 'arich_last_nav';
  const mqlReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqlDesktop = window.matchMedia('(min-width: 761px)');

  let sceneApi = null;
  let activeNav = null;
  let overlayEl = null;

  function isReducedMotion() {
    return (
      mqlReduce.matches ||
      sessionStorage.getItem(REDUCE_KEY) === '1' ||
      document.body.classList.contains('reduce-motion')
    );
  }

  function updateMotionUI() {
    const reduced = isReducedMotion();
    document.body.classList.toggle('reduce-motion', reduced);
    if (motionBtn) {
      motionBtn.hidden = false;
      motionBtn.setAttribute('aria-pressed', reduced ? 'true' : 'false');
      motionBtn.textContent = reduced ? 'Gerakan dikurangi' : 'Kurangi gerakan';
    }
    if (reduced && sceneApi) {
      sceneApi.destroy();
      sceneApi = null;
      window.__arichScene = null;
    }
  }

  if (sessionStorage.getItem(REDUCE_KEY) === '1') {
    document.body.classList.add('reduce-motion');
  }
  updateMotionUI();

  if (motionBtn) {
    motionBtn.addEventListener('click', () => {
      const next = !isReducedMotion();
      sessionStorage.setItem(REDUCE_KEY, next ? '1' : '0');
      document.body.classList.toggle('reduce-motion', next);
      updateMotionUI();
      if (!next) maybeLoad3D();
    });
  }

  function canUseWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {
      return false;
    }
  }

  function maybeLoad3D() {
    if (sceneApi || isReducedMotion() || !mqlDesktop.matches) return;
    if (navigator.connection && navigator.connection.saveData) return;
    if (!canUseWebGL()) return;

    const load = () => {
      import('./scene.js')
        .then((mod) =>
          mod.initCabinetScene({
            stageEl,
            slots,
            onFallback: () => {
              sceneApi = null;
              window.__arichScene = null;
            }
          })
        )
        .then((api) => {
          if (api) {
            sceneApi = api;
            window.__arichScene = api;
          }
        })
        .catch(() => {
          sceneApi = null;
        });
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(load, { timeout: 600 });
    } else {
      setTimeout(load, 0);
    }
  }

  maybeLoad3D();
  mqlDesktop.addEventListener('change', () => {
    if (!mqlDesktop.matches && sceneApi) {
      sceneApi.destroy();
      sceneApi = null;
      window.__arichScene = null;
    } else {
      maybeLoad3D();
    }
  });

  function clearOverlay() {
    if (overlayEl) {
      overlayEl.remove();
      overlayEl = null;
    }
  }

  function cancelActiveAnimation() {
    if (!activeNav) return;
    const { slug, slot, timerId } = activeNav;
    if (timerId) clearTimeout(timerId);
    slot.classList.remove('is-opening');
    if (sceneApi) sceneApi.resetImmediate(slug);
    clearOverlay();
    activeNav = null;
  }

  function finishNavigation(href) {
    window.location.assign(href);
  }

  function createSheetOverlay(slot, startRect) {
    clearOverlay();
    const title = slot.querySelector('.plate-label')?.textContent?.trim() || '';
    const topic = slot.querySelector('.sheet-kicker')?.textContent?.trim() || '';
    const question = slot.querySelector('.plate-question')?.textContent?.trim() || '';
    const accent = getComputedStyle(slot).getPropertyValue('--study-accent').trim() || '#364F7C';

    const el = document.createElement('div');
    el.className = 'sheet-overlay';
    el.style.setProperty('--study-accent', accent);
    el.style.left = `${startRect.left}px`;
    el.style.top = `${startRect.top}px`;
    el.style.width = `${startRect.width}px`;
    el.style.height = `${startRect.height}px`;
    el.innerHTML = `<div class="sheet-overlay-inner"><p class="eyebrow">${topic}</p><h2>${title}</h2><p>${question}</p></div>`;
    document.body.appendChild(el);
    overlayEl = el;

    requestAnimationFrame(() => {
      if (!overlayEl) return;
      el.style.left = '0px';
      el.style.top = '0px';
      el.style.width = '100vw';
      el.style.height = '100vh';
    });
  }

  function saveNavState(slug, origin) {
    try {
      sessionStorage.setItem(
        NAV_KEY,
        JSON.stringify({ slug, origin, scrollY: window.scrollY })
      );
    } catch {
      // ignore storage quota errors
    }
  }

  function restoreReturnFocus() {
    let targetEl = null;
    const hash = window.location.hash;
    if (hash && hash.startsWith('#lemari-')) {
      const container = document.querySelector(hash);
      targetEl = container?.querySelector('a') || container;
    } else {
      try {
        const raw = sessionStorage.getItem(NAV_KEY);
        if (raw) {
          const saved = JSON.parse(raw);
          const container = document.querySelector(`#lemari-${saved.slug}`);
          targetEl = container?.querySelector('a') || container;
          if (typeof saved.scrollY === 'number') {
            window.scrollTo({ top: saved.scrollY, behavior: 'auto' });
          }
        }
      } catch {
        // ignore
      }
    }
    if (targetEl && typeof targetEl.focus === 'function') {
      targetEl.focus({ preventScroll: true });
    }
  }

  window.addEventListener('pageshow', (e) => {
    cancelActiveAnimation();
    if (e.persisted || window.location.hash) {
      restoreReturnFocus();
    }
  });

  if (window.location.hash) {
    restoreReturnFocus();
  }

  // Hover sync with 3D cabinets
  slots.forEach((slot) => {
    const slug = slot.dataset.slug;
    const trigger = slot.querySelector('.cabinet-trigger');
    if (!trigger) return;

    trigger.addEventListener('pointerenter', () => sceneApi?.setHover(slug, true));
    trigger.addEventListener('pointerleave', () => sceneApi?.setHover(slug, false));
    trigger.addEventListener('focus', () => sceneApi?.setHover(slug, true));
    trigger.addEventListener('blur', () => sceneApi?.setHover(slug, false));
  });

  // Click handling for cabinet triggers and index links
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-study-link]');
    if (!link) return;

    // Preserve native browser behavior for modified clicks
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    const slug = link.dataset.studyLink;
    const origin = link.dataset.origin === 'index' ? 'index' : 'cabinet';
    const href = link.getAttribute('href');
    if (!href) return;

    saveNavState(slug, origin);

    if (origin === 'index' || isReducedMotion()) {
      return; // normal instant navigation
    }

    e.preventDefault();
    if (activeNav) return; // double-click guard

    const slot = document.getElementById(`lemari-${slug}`);
    if (!slot) {
      finishNavigation(href);
      return;
    }

    activeNav = { slug, slot, href, timerId: null };
    slot.classList.add('is-opening');

    const startZoom = () => {
      if (!activeNav || activeNav.slug !== slug) return;
      const rect =
        sceneApi?.getSheetScreenRect(slug) ||
        slot.querySelector('.cabinet-frame')?.getBoundingClientRect() ||
        slot.getBoundingClientRect();
      createSheetOverlay(slot, rect);
      activeNav.timerId = setTimeout(() => {
        if (activeNav && activeNav.slug === slug) {
          finishNavigation(href);
        }
      }, 280);
    };

    if (sceneApi && mqlDesktop.matches) {
      sceneApi.openCabinet(slug, startZoom);
    } else {
      // Mobile / poster path: short door + sheet zoom <= 400ms total
      activeNav.timerId = setTimeout(startZoom, 120);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeNav) {
      e.preventDefault();
      cancelActiveAnimation();
    }
  });

  window.addEventListener('resize', () => {
    if (activeNav) {
      const href = activeNav.href;
      cancelActiveAnimation();
      finishNavigation(href);
    }
  });
})();
