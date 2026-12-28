/* PitStop OS: window, pages, boot, start menu, taskbar. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = () => innerWidth <= 760;

  const win = $('#win');
  const body = $('#winBody');
  const pages = $$('.page[data-page]');
  const task = $('#task');
  const startBtn = $('#startBtn');
  const startMenu = $('#startMenu');
  const LAPS = { lab: 1, 'work-and-travel': 2, university: 3, bernoulli: 4 };
  const TITLES = {
    home: 'My Portfolio', about: 'About the driver', lab: 'Lab', 'work-and-travel': 'Work and Travel',
    university: 'University', bernoulli: 'Bernoulli', contact: 'Contact',
  };
  const KEYS = ['about', 'lab', 'work-and-travel', 'university', 'bernoulli', 'contact'];

  /* ---------- name grid: lights up square by square ---------- */
  const FONT = {
    A: '.###.|#...#|#...#|#####|#...#|#...#|#...#',
    B: '####.|#...#|#...#|####.|#...#|#...#|####.',
    C: '.####|#....|#....|#....|#....|#....|.####',
    D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
    E: '#####|#....|#....|####.|#....|#....|#####',
    H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
    N: '#...#|##..#|#.#.#|#..##|#...#|#...#|#...#',
    O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.',
    R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
    S: '.####|#....|#....|.###.|....#|....#|####.',
    Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  };
  function buildName() {
    const grid = $('#nameGrid');
    if (!grid) return;
    const words = ['BERNARDO', 'ZSCHABER'];
    const cols = 1 + words[0].length * 6, rows = 1 + 8 * words.length;
    const lit = new Set();
    words.forEach((word, wi) => {
      [...word].forEach((ch, ci) => {
        FONT[ch].split('|').forEach((line, y) => {
          [...line].forEach((px, x) => { if (px === '#') lit.add(`${1 + ci * 6 + x},${1 + wi * 8 + y}`); });
        });
      });
    });
    let out = '';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const on = lit.has(`${x},${y}`);
        if (on) {
          const shade = 1 + Math.floor(Math.random() * 4);
          const tone = shade === 1 ? 3 : shade; // fewer pale squares
          const d = (x * 28 + Math.random() * 700) | 0;
          out += `<rect class="on l${tone}" x="${x}" y="${y}" width=".86" height=".86" style="--d:${d}ms"/>`;
        } else {
          out += `<rect x="${x + 0.33}" y="${y + 0.33}" width=".2" height=".2"/>`;
        }
      }
    }
    grid.innerHTML = `<svg viewBox="-.1 -.1 ${cols} ${rows}" shape-rendering="crispEdges">${out}</svg>`;
    replayName();
  }
  function replayName() {
    const grid = $('#nameGrid');
    if (!grid || reduce) return;
    grid.classList.remove('is-anim');
    void grid.offsetWidth;
    grid.classList.add('is-anim');
  }

  /* ---------- pages ---------- */
  const stack = [];
  let current = null;
  function go(name, opts = {}) {
    const page = pages.find((p) => p.dataset.page === name) || pages[0];
    name = page.dataset.page;
    if (name === current) { body.scrollTop = 0; return; }
    if (current && !opts.back) stack.push(current);
    current = name;
    pages.forEach((p) => p.classList.toggle('is-on', p === page));
    $('#addr').textContent = 'C:\\PITSTOP\\PORTFOLIO\\' + page.dataset.path;
    $('#taskLabel').textContent = TITLES[name];
    win.classList.toggle('on-home', name === 'home');
    $$('.win__nav a').forEach((a) => a.classList.toggle('is-on', a.dataset.go === name));
    $('#btnBack').disabled = stack.length === 0;
    const lap = LAPS[name];
    $('#lapCell').textContent = lap ? `Lap ${lap}/4` : name === 'contact' ? 'Finish line' : 'Pit lane';
    $('#trayLap').textContent = lap ? `Lap ${lap}/4` : '#30';
    body.scrollTo({ top: 0, behavior: 'instant' });
    if (name === 'home') replayName();
    if (!opts.fromHash) {
      const hash = name === 'home' ? ' ' : '#' + name;
      history.replaceState(null, '', hash === ' ' ? location.pathname : hash);
    }
  }

  /* ---------- window state ---------- */
  function openWin(name) {
    const wasHidden = win.classList.contains('is-min') || win.classList.contains('is-closed');
    win.classList.remove('is-min', 'is-closed', 'is-blur');
    task.hidden = false;
    task.classList.add('is-active');
    if (wasHidden && !reduce) {
      win.classList.remove('is-opening'); void win.offsetWidth; win.classList.add('is-opening');
    }
    if (name) go(name);
  }
  function minimize() { win.classList.add('is-min'); task.classList.remove('is-active'); }
  function closeWin() { win.classList.add('is-closed'); task.hidden = true; }
  function toggleMax() { if (!small()) win.classList.toggle('is-max'); }

  $('#btnMin').addEventListener('click', minimize);
  $('#btnMax').addEventListener('click', toggleMax);
  $('#btnClose').addEventListener('click', closeWin);
  $('#btnBack').addEventListener('click', () => { if (stack.length) go(stack.pop(), { back: true }); });
  task.addEventListener('click', () => {
    if (win.classList.contains('is-min') || win.classList.contains('is-blur')) openWin();
    else minimize();
  });
  win.addEventListener('pointerdown', () => { win.classList.remove('is-blur'); task.classList.add('is-active'); });

  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); go(g.dataset.go); }
  });

  /* ---------- drag the title bar ---------- */
  const bar = $('#winBar');
  bar.addEventListener('dblclick', (e) => { if (!e.target.closest('.ctrl')) toggleMax(); });
  bar.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.ctrl') || small() || win.classList.contains('is-max') || e.button !== 0) return;
    const desk = $('#desktop').getBoundingClientRect();
    const r = win.getBoundingClientRect();
    const dx = e.clientX - r.left, dy = e.clientY - r.top;
    bar.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const x = Math.min(Math.max(ev.clientX - dx, -r.width + 120), desk.width - 120);
      const y = Math.min(Math.max(ev.clientY - dy, 0), desk.height - 30);
      win.style.left = x + 'px';
      win.style.top = y + 'px';
    };
    const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up);
    bar.addEventListener('pointercancel', up);
  });

  /* ---------- desktop icons ---------- */
  const icons = $$('.icon');
  icons.forEach((icon) => {
    icon.addEventListener('click', (e) => {
      icons.forEach((i) => i.classList.toggle('is-sel', i === icon));
      win.classList.add('is-blur');
      task.classList.remove('is-active');
      if (icon.tagName === 'A') { if (!coarse && e.detail === 1) e.preventDefault(); return; }
      if (coarse || e.detail === 0) openWin(icon.dataset.open); // touch or keyboard
    });
    icon.addEventListener('dblclick', () => {
      if (icon.tagName === 'A') { window.open(icon.href, '_blank', 'noopener'); return; }
      openWin(icon.dataset.open);
    });
  });
  $('#desktop').addEventListener('pointerdown', (e) => {
    if (e.target.closest('.icon') || e.target.closest('.win')) return;
    icons.forEach((i) => i.classList.remove('is-sel'));
    win.classList.add('is-blur');
    task.classList.remove('is-active');
  });

  /* ---------- start menu ---------- */
  function setStart(open) {
    startMenu.hidden = !open;
    startBtn.setAttribute('aria-expanded', String(open));
    if (open) $('button', startMenu).focus({ preventScroll: true });
  }
  startBtn.addEventListener('click', (e) => { e.stopPropagation(); setStart(startMenu.hidden); });
  startMenu.addEventListener('click', (e) => {
    const b = e.target.closest('button, a');
    if (!b) return;
    setStart(false);
    if (b.dataset.open) openWin(b.dataset.open);
    else if (b.id === 'btnRestart') boot(true);
    else if (b.id === 'btnShutdown') shutdown();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!startMenu.hidden && !e.target.closest('#startMenu') && !e.target.closest('#startBtn')) setStart(false);
  });

  /* ---------- engine off ---------- */
  const off = $('#off');
  function shutdown() {
    off.hidden = false;
    const wake = () => { off.hidden = true; boot(true); };
    setTimeout(() => {
      off.addEventListener('click', wake, { once: true });
      addEventListener('keydown', function k() { if (!off.hidden) wake(); removeEventListener('keydown', k); }, { once: true });
    }, 300);
  }

  /* ---------- boot ---------- */
  const bootEl = $('#boot');
  let bootTimer = null;
  function endBoot() {
    if (bootEl.classList.contains('is-out') || !bootEl.classList.contains('is-on')) return;
    clearTimeout(bootTimer);
    bootEl.classList.add('is-out');
    setTimeout(() => bootEl.classList.remove('is-on', 'is-out'), reduce ? 0 : 450);
    try { sessionStorage.setItem('pitstop-booted', '1'); } catch (_) {}
    if (current === 'home') setTimeout(replayName, reduce ? 0 : 300);
  }
  function boot(force) {
    let seen = false;
    try { seen = sessionStorage.getItem('pitstop-booted') === '1'; } catch (_) {}
    document.documentElement.classList.remove('boot-pending');
    if ((!force && seen) || reduce) return;
    bootEl.classList.remove('is-out');
    bootEl.classList.add('is-on');
    clearTimeout(bootTimer);
    bootTimer = setTimeout(endBoot, 2800);
  }
  bootEl.addEventListener('click', endBoot);
  addEventListener('keydown', (e) => {
    if (bootEl.classList.contains('is-on')) { endBoot(); e.preventDefault(); return; }
    if (e.key === 'Escape' && !startMenu.hidden) { setStart(false); startBtn.focus(); return; }
    if (e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= KEYS.length) openWin(KEYS[n - 1]);
  });

  /* ---------- clock ---------- */
  const clock = $('#clock');
  const tick = () => {
    const d = new Date();
    clock.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    clock.dateTime = d.toISOString();
  };
  tick();
  setInterval(tick, 30000);

  /* ---------- start ---------- */
  buildName();
  const fromHash = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    go(TITLES[h] ? h : 'home', { fromHash: true });
  };
  addEventListener('hashchange', fromHash);
  fromHash();
  $('#btnBack').disabled = true;
  boot(false);
})();
