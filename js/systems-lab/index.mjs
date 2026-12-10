import { copy } from './copy.mjs';
import { advanceRun, DRIVE_MS, positionOnRoute, startRun } from './model.mjs';
import { markup } from './view.mjs';

export function mountLab(root, initialLanguage = 'ar') {
  root.innerHTML = markup;
  const find = (key) => root.querySelector(`[data-sl-${key}]`);
  const ui = Object.fromEntries([
    'car', 'move', 'reset', 'status', 'event', 'event-icon', 'event-detail', 'empty', 'payload',
  ].map((key) => [key, find(key)]));
  let strings;
  let run = startRun();
  let moving = false;
  let frame = null;

  function setText(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  function renderDashboard() {
    const event = run.event;
    root.dataset.slInside = String(run.inside);
    setText(ui.status, run.inside ? strings.inside : strings.outside);
    setText(ui.event, event ? strings.entered : strings.waiting);
    setText(ui['event-icon'], event ? '✓' : '○');
    setText(ui['event-detail'], event ? strings.enteredDetail : strings.waitingDetail);
    setText(ui.move, moving ? strings.moving : event ? strings.arrived : strings.move);
    // Keep the triggering button in the tab order while it is busy or completed.
    ui.move.setAttribute('aria-disabled', String(moving || Boolean(event)));
    ui.reset.disabled = !moving && !event;
    ui.empty.hidden = Boolean(event);
    ui.payload.hidden = !event;
    setText(ui.payload, event ? JSON.stringify(event, null, 2) : '');
  }

  function renderMap() {
    const { x, y } = positionOnRoute(run.progress);
    ui.car.setAttribute('transform', `translate(${x} ${y})`);
  }

  function setLanguage(nextLanguage) {
    const lang = nextLanguage === 'en' ? 'en' : 'ar';
    strings = copy[lang];
    root.lang = lang;
    root.dir = lang === 'en' ? 'ltr' : 'rtl';
    root.querySelectorAll('[data-sl-copy]').forEach((element) => {
      setText(element, strings[element.dataset.slCopy]);
    });
    renderDashboard();
  }

  function drive() {
    if (moving || run.event) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      run = advanceRun(run, 1);
      renderMap();
      renderDashboard();
      return;
    }
    moving = true;
    renderDashboard();
    let startedAt;
    function tick(timestamp) {
      startedAt ??= timestamp;
      const previousEvent = run.event;
      run = advanceRun(run, (timestamp - startedAt) / DRIVE_MS);
      renderMap();
      if (run.progress >= 1) {
        frame = null;
        moving = false;
        renderDashboard();
      } else {
        if (run.event !== previousEvent) renderDashboard();
        frame = requestAnimationFrame(tick);
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function reset() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    moving = false;
    run = startRun();
    renderMap();
    renderDashboard();
    ui.move.focus();
  }

  ui.move.addEventListener('click', drive);
  ui.reset.addEventListener('click', reset);
  setLanguage(initialLanguage);
  return {
    setLanguage,
    destroy() {
      if (frame !== null) cancelAnimationFrame(frame);
      ui.move.removeEventListener('click', drive);
      ui.reset.removeEventListener('click', reset);
      root.replaceChildren();
    },
  };
}
