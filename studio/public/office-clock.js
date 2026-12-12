// The room follows the visitor's local clock, including fractional minutes.
export function nightWeight(date = new Date()) {
  const minutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  if (minutes < 330 || minutes >= 1080) return 1;
  if (minutes < 360) return 1 - (minutes - 330) / 30;
  if (minutes < 1050) return 0;
  return (minutes - 1050) / 30;
}

export function createOfficeClock({onChange} = {}) {
  let current;
  function refresh() {
    const next = nightWeight();
    if (next !== current) {
      current = next;
      onChange?.(next);
    }
    return current;
  }
  function onVisibility() {
    if (!document.hidden) refresh();
  }
  const timer = setInterval(onVisibility, 60000);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('focus', refresh);
  refresh();
  return {
    refresh,
    getWeight: () => current,
    dispose() {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', refresh);
    }
  };
}
