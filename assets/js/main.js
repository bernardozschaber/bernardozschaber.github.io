/* Interações da página: luzes de largada, hotbar, trilha lateral, telemetria e entradas. */
(function () {
  const M = window.Motion || null;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RACE = (window.RACE = window.RACE || { started: false, scrollBoost: 0 });

  /* ---------- luzes de largada ---------- */
  const lights = document.getElementById('lights');
  const go = document.getElementById('go');
  function startRace() {
    RACE.started = true;
    document.dispatchEvent(new CustomEvent('race:start'));
  }
  if (reduce || !lights) {
    if (lights) lights.classList.add('is-done');
    startRace();
  } else {
    const bulbs = [...lights.querySelectorAll('span')];
    bulbs.forEach((b, i) => setTimeout(() => b.classList.add('on'), 500 + i * 420));
    setTimeout(() => {
      bulbs.forEach((b) => b.classList.remove('on'));
      lights.classList.add('is-go');
      if (M) M.animate(go, { opacity: [0, 1, 1, 0], scale: [0.6, 1.15, 1, 1] }, { duration: 1.3, times: [0, 0.2, 0.7, 1] });
      startRace();
    }, 500 + bulbs.length * 420 + 380);
    setTimeout(() => lights.classList.add('is-done'), 500 + bulbs.length * 420 + 1800);
  }

  /* ---------- seções, hotbar e voltas ---------- */
  const slots = [...document.querySelectorAll('#hotbar a')];
  const slotName = document.getElementById('slotName');
  const sections = [...document.querySelectorAll('[data-slot]')];
  const lapEl = document.getElementById('lap');
  const lapSections = [...document.querySelectorAll('[data-lap]')];
  let active = -1;
  let nameTimer = null;
  let bestLap = 0;

  function showName(text) {
    if (!slotName) return;
    slotName.textContent = text;
    clearTimeout(nameTimer);
    if (M && !reduce) {
      M.animate(slotName, { opacity: 1 }, { duration: 0.12 });
      nameTimer = setTimeout(() => M.animate(slotName, { opacity: 0 }, { duration: 0.6 }), 1400);
    } else {
      slotName.style.opacity = 1;
      nameTimer = setTimeout(() => (slotName.style.opacity = 0), 1400);
    }
  }

  function setActive(i, announce) {
    if (i === active) return;
    active = i;
    slots.forEach((a, n) => a.classList.toggle('is-active', n === i));
    if (announce && slots[i]) showName(slots[i].getAttribute('aria-label'));
  }

  function currentSlot() {
    const line = window.innerHeight * 0.45;
    let idx = 0;
    for (const s of sections) {
      if (s.getBoundingClientRect().top <= line) idx = Number(s.dataset.slot);
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) idx = slots.length - 1;
    return idx;
  }

  function updateLap() {
    const line = window.innerHeight * 0.6;
    let lap = 0;
    for (const s of lapSections) if (s.getBoundingClientRect().top <= line) lap = Number(s.dataset.lap);
    if (lap > bestLap) bestLap = lap;
    if (lapEl) lapEl.textContent = String(lap);
  }

  /* ---------- trilha lateral ---------- */
  const track = document.getElementById('track');
  const trackCar = document.getElementById('trackCar');
  let marks = [];
  function docProgressFor(y) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
  }
  function buildMarks() {
    if (!track || getComputedStyle(track).display === 'none') return;
    marks.forEach((m) => m.el.remove());
    marks = [];
    const H = track.clientHeight;
    const targets = [...lapSections, document.getElementById('finish')];
    targets.forEach((s) => {
      const label = s.querySelector('.lap-head__title')?.textContent || 'Finish';
      const y = s.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45;
      const p = docProgressFor(y);
      const el = document.createElement('div');
      el.className = 'track__mark';
      el.style.top = `${p * (H - 32) + 11}px`;
      el.innerHTML = `<span>${label}</span>`;
      track.appendChild(el);
      marks.push({ el, p });
    });
  }
  function updateTrack() {
    if (!track || !trackCar) return;
    const p = docProgressFor(window.scrollY);
    const H = track.clientHeight;
    trackCar.style.transform = `translateY(${p * (H - 32)}px)`;
    track.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.6);
    marks.forEach((m) => m.el.classList.toggle('is-near', Math.abs(m.p - p) < 0.035));
  }

  /* ---------- rolagem → velocidade ---------- */
  let lastY = window.scrollY;
  let lastT = performance.now();
  let ticking = false;
  function onScroll() {
    const now = performance.now();
    const dy = Math.abs(window.scrollY - lastY);
    const dt = Math.max(16, now - lastT);
    RACE.scrollBoost = Math.min(1, RACE.scrollBoost + (dy / dt) * 0.08);
    lastY = window.scrollY;
    lastT = now;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        setActive(currentSlot(), true);
        updateLap();
        updateTrack();
        ticking = false;
      });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { buildMarks(); updateTrack(); });
  window.addEventListener('load', () => { buildMarks(); updateTrack(); });
  setActive(currentSlot(), false);
  updateLap();
  buildMarks();
  updateTrack();

  /* ---------- teclado: 1–6 trocam de volta, H buzina ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))) return;
    const n = Number(e.key);
    if (n >= 1 && n <= slots.length) {
      e.preventDefault();
      const href = slots[n - 1].getAttribute('href');
      document.querySelector(href)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      setActive(n - 1, true);
    } else if (e.key === 'h' || e.key === 'H') {
      RACE.honk && RACE.honk();
    }
  });
  slots.forEach((a, i) => a.addEventListener('click', () => setActive(i, true)));

  /* ---------- telemetria (contagem) e entradas ---------- */
  if (!M || reduce) return;
  const { animate, inView, stagger } = M;

  document.querySelectorAll('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count);
    const from = to > 1000 ? to - 40 : 0;
    el.textContent = String(from);
    inView(el, () => {
      animate(from, to, { duration: 1.4, ease: [0.2, 0.8, 0.2, 1], onUpdate: (v) => (el.textContent = String(Math.round(v))) });
    }, { amount: 0.8 });
  });

  const reveal = (els, opts = {}) => {
    els.forEach((el) => { el.style.opacity = 0; el.style.transform = 'translateY(36px)'; });
    return els;
  };
  const clear = (el) => { el.style.transform = ''; };

  document.querySelectorAll('.lap-section, .pilot, .finish').forEach((sec) => {
    const head = reveal([...sec.querySelectorAll('.lap-head, .pilot__text, .finish__inner > *:not(.finish__trophy)')]);
    const cards = reveal([...sec.querySelectorAll('.card, .pilot__card, .finish__trophy')]);
    const checker = sec.querySelector('.checker:not(.checker--big)');
    if (checker) checker.style.transformOrigin = '0 50%', checker.style.transform = 'scaleX(0)';
    inView(sec, () => {
      if (head.length) animate(head, { opacity: 1, transform: 'translateY(0px)' }, { duration: 0.6, delay: stagger(0.08), ease: [0.2, 0.8, 0.2, 1] });
      if (checker) animate(checker, { transform: 'scaleX(1)' }, { duration: 0.8, ease: 'easeOut' });
      if (cards.length) {
        animate(cards, { opacity: 1, transform: 'translateY(0px)' }, { duration: 0.7, delay: stagger(0.12, { startDelay: 0.15 }), ease: [0.2, 0.8, 0.2, 1] })
          .then(() => cards.forEach(clear));
      }
    }, { amount: 0.15 });
  });
})();
