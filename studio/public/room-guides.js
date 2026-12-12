export function createRoomGuides({office, host, roomMap, closeDrawer, status}) {
  const help = document.querySelector('[data-room-help]');
  const helpContent = document.querySelector('#room-help-content');
  help?.addEventListener('click', () => {
    const open = help.getAttribute('aria-expanded') !== 'true';
    help.setAttribute('aria-expanded', String(open));
    helpContent.hidden = !open;
  });
  const intro = document.querySelector('#drawer-intro');
  if (!intro) return;
  if(matchMedia('(any-pointer:coarse)').matches)intro.textContent='Tap atau tarik laci';

  let introduced = false;
  let positionFrame;
  try { introduced = sessionStorage.getItem('arich-drawer-introduced') === 'true'; } catch {}

  function positionIntro() {
    positionFrame = undefined;
    if (introduced || office.getAttribute('aria-busy') === 'true' || office.inert || office.dataset.roomFocus) {
      intro.hidden = true;
      return;
    }
    const live = !host.hidden;
    const targets = live ? host.querySelectorAll('[data-project-drawer]') :
      roomMap.querySelectorAll('[data-object="drawer"] polygon');
    const bounds = [...targets].map(target => target.getBoundingClientRect()).find(rect =>
      rect.width > 0 && rect.height > 0 && rect.right > 44 && rect.left < innerWidth - 44 &&
      rect.bottom > 44 && rect.top < innerHeight - 44);
    if (!bounds) { intro.hidden = true; return; }
    const x = Math.max(60, Math.min(innerWidth - 60, bounds.left + bounds.width / 2));
    const y = Math.max(50, Math.min(innerHeight - 50, bounds.top - 8));
    intro.style.left = x + 'px';
    intro.style.top = y + 'px';
    intro.hidden = false;
  }
  function schedulePosition() {
    if (!positionFrame) positionFrame = requestAnimationFrame(positionIntro);
  }
  function quietRoutineStatus() {
    const text = status.textContent.trim();
    status.dataset.quiet = String(/^(Pilih |Klik map |Membuka laci |Mengembalikan |BodyPerformance ada di meja)/.test(text) || / · \d+ map\./.test(text));
  }
  const statusObserver = new MutationObserver(quietRoutineStatus);
  statusObserver.observe(status, {childList: true, subtree: true, characterData: true});
  quietRoutineStatus();
  if (introduced) return;

  const drawerObserver = new MutationObserver(() => {
    if (!closeDrawer.hidden) {
      introduced = true;
      intro.hidden = true;
      try { sessionStorage.setItem('arich-drawer-introduced', 'true'); } catch {}
      targetObserver.disconnect();
      roomObserver.disconnect();
      office.removeEventListener('scroll', schedulePosition);
      window.removeEventListener('resize', schedulePosition);
      drawerObserver.disconnect();
    }
  });
  drawerObserver.observe(closeDrawer, {attributes: true, attributeFilter: ['hidden']});
  const targetObserver = new MutationObserver(schedulePosition);
  targetObserver.observe(host, {subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'hidden']});
  const roomObserver = new MutationObserver(schedulePosition);
  roomObserver.observe(office, {attributes: true, attributeFilter: ['aria-busy', 'inert', 'data-room-focus']});
  office.addEventListener('scroll', schedulePosition, {passive: true});
  window.addEventListener('resize', schedulePosition);
  schedulePosition();
}
