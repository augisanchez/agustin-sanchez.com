/* Paper and ink: behavior. Load at the end of <body>. No dependencies, and every page still reads without it.
   1. Light and dark: a [data-theme-toggle] button. Follows the system until someone chooses, then remembers.
   2. Registration marks: every mark is a real break in the content.
   3. Reading bar: fill, and a tick where each section starts. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 1. Light and dark. Put this line in <head> too, so the page never flashes the wrong mode:
     <script>(function(d,t){try{t=localStorage.getItem('theme')}catch(e){}d.dataset.theme=t||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')})(document.documentElement)</script> */
  const root = document.documentElement, mq = matchMedia('(prefers-color-scheme:dark)'), buttons = $$('[data-theme-toggle]');

  // Toggle switches: click, keyboard, or drag the knob
  const flip = (t, on) => {
    if (on === (t.getAttribute('aria-checked') === 'true')) return;
    t.setAttribute('aria-checked', on);
    t.dispatchEvent(new CustomEvent('pi-toggle', { bubbles: true, detail: { on } }));
  };
  let drag = null, dragged = 0;
  document.addEventListener('pointerdown', e => {
    const i = e.target.closest && e.target.closest('.pi-toggle i'), t = i && i.parentElement;
    if (!t || t.disabled || e.button) return;
    const go = parseFloat(getComputedStyle(t).getPropertyValue('--go')) || 20;
    drag = { t, i, go, id: e.pointerId, x: e.clientX, from: t.getAttribute('aria-checked') === 'true' ? go : 0, now: null };
  });
  document.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = e.clientX - drag.x; if (drag.now === null && Math.abs(d) < 4) return;
    drag.now = Math.max(0, Math.min(drag.go, drag.from + d));
    drag.t.classList.add('drag'); drag.i.style.setProperty('--x', drag.now + 'px');
  });
  const drop = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const { t, i, go, now } = drag; drag = null; if (now === null) return;
    t.classList.remove('drag'); i.style.removeProperty('--x');
    if (e.type === 'pointerup') { dragged = e.timeStamp; flip(t, now > go / 2); }
  };
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.pi-toggle'); if (!t || t.disabled) return;
    if (e.detail && dragged && e.timeStamp - dragged < 50) { dragged = 0; return; }  // the click that ends a drag
    flip(t, t.getAttribute('aria-checked') !== 'true');
  });

  const saved = () => { try { return localStorage.getItem('theme'); } catch (e) { return null; } };
  const setTheme = t => { root.dataset.theme = t; buttons.forEach(b => b.setAttribute('aria-pressed', t === 'dark')); };
  setTheme(root.dataset.theme || saved() || (mq.matches ? 'dark' : 'light'));
  buttons.forEach(b => b.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', t); } catch (e) {} setTheme(t); }));
  mq.addEventListener('change', e => { if (!saved()) setTheme(e.matches ? 'dark' : 'light'); });

  /* 2. Registration marks
     Between sections: a full row. One mark in each margin, plus the column lines of what comes next.
     Between major elements, people, and rows of a card grid: a mark in each margin.
     A column edge right beside the margin gets no mark of its own, so edges are never doubled. Phones get none in the margin.
     With a reading bar in the left margin, name the text column: <main data-text=".col">. The left mark then moves in to the outer edge of the tabs beside it,
     or to the text edge when the tabs reach the bar. It stays the partner of the right mark: same look, same height, one for one. */
  const main = $('main');
  if (!main) return;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
  svg.setAttribute('class', 'pi-marks'); svg.setAttribute('aria-hidden', 'true'); svg.append(path); document.body.prepend(svg);

  /* offsets, not rects: an element that is still arriving is moved by a transform, and its place on the page is not */
  const at = e => { let x = 0, y = 0, n = e; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { l: x, t: y, r: x + e.offsetWidth, b: y + e.offsetHeight }; };
  const kids = e => [...e.children].filter(c => c.offsetHeight > 1 && !/absolute|fixed/.test(getComputedStyle(c).position));
  const mid = (a, b) => (a + b) / 2;
  const lines = a => { if (!a.length) return []; const t = Math.min(...a.map(q => q.t)), f = a.filter(q => Math.abs(q.t - t) < 4).sort((p, q) => p.l - q.l); return [f[0].l, ...f.slice(1).map((q, i) => mid(f[i].r, q.l)), f[f.length - 1].r]; };
  const columns = s => { const g = $('.pi-cols,.pi-block', s); if (!g) return []; return lines(kids(g.matches('.pi-rows') ? g.firstElementChild : g).map(at)); };
  const MAJOR = 'figure,.pi-block,.pi-people,.pi-cols,.pi-sub,.pi-quote,.pi-cover,.pi-photo';

  const draw = () => {
    const width = root.clientWidth, pad = edge(), wide = width > 560, X = [pad / 2, width - pad / 2];
    const sections = $$('.pi-section,.pi-results', main), rows = [], side = [[], []], d = [];
    const tx = wide && main.dataset.text && $(main.dataset.text, main) ? at($(main.dataset.text, main)).l : 0, tab = tx - Math.min(55, Math.max(20, width * .038));
    const left = tab - X[0] >= 72 ? tab : tx - X[0] >= 55 ? tx : X[0], end = sections.length ? at(sections[sections.length - 1]).b : 0;
    const put = (x, y) => { const Y = Math.round(y) + .5; d.push(`M${(x - 5.5).toFixed(2)} ${Y}h11M${x.toFixed(2)} ${Y - 5.5}v11`); };
    sections.forEach((s, i) => {
      if (i) { const a = at(sections[i - 1]).b, b = at(s).t; if (b - a > 34) rows.push([mid(a, b), columns(s)]); }
      if (s.matches('.pi-results')) return;                       /* its cuts already run to the screen edge */
      const k = kids(s);
      k.forEach((e, j) => { if (!j || k[j - 1].matches('.pi-tag')) return; const p = k[j - 1], a = at(p).b, b = at(e).t; if ((e.matches(MAJOR) || p.matches(MAJOR)) && b - a > 20) side.forEach(q => q.push(mid(a, b))); });
      $$('.pi-people,.pi-cols', s).forEach(g => { const a = kids(g).map(at); if (!a.length) return; const l = Math.min(...a.map(q => q.l)), r = Math.max(...a.map(q => q.r));
        [a.filter(q => q.l < l + 4), a.filter(q => q.r > r - 4)].forEach((c, n) => c.sort((p, q) => p.t - q.t).forEach((q, j) => { if (j) side[n].push(mid(c[j - 1].b, q.t)); })); });
    });
    rows.forEach(([y, c]) => c.forEach(x => { if (![...X, left].some(z => Math.abs(z - x) < 72)) put(x, y); else if (!wide) put(x, y); }));
    const foot = $('.pi-footer'), last = sections.length && foot && !sections[sections.length - 1].matches('.pi-results') ? [mid(at(main).b, at(foot).t)] : [];
    if (wide) side.forEach((s, n) => { const keep = [...rows.map(r => r[0]), ...last]; s.sort((a, b) => a - b).forEach(y => { if (!keep.some(z => Math.abs(z - y) < 55)) keep.push(y); }); keep.forEach(y => put(!n && y < end ? left : X[n], y)); });
    svg.style.height = document.body.offsetHeight + 'px'; path.setAttribute('d', d.join(''));

    /* 3. Reading bar ticks */
    const bar = $('.pi-read');
    if (bar) { $$('b', bar).forEach(b => b.remove()); const run = root.scrollHeight - innerHeight; if (run > 0) sections.forEach(s => { const v = (at(s).t - innerHeight * .35) / run; if (v > .01 && v < .995) { const b = document.createElement('b'); b.style.top = (v * 100).toFixed(2) + '%'; bar.append(b); } }); fill(); }
  };
  const edge = () => { const w = $('.pi-wrap') || main; return parseFloat(getComputedStyle(w).paddingLeft) || 40; };
  const fill = () => { const bar = $('.pi-read'), run = root.scrollHeight - innerHeight; if (bar) bar.style.setProperty('--read', run > 0 ? Math.min(1, Math.max(0, scrollY / run)).toFixed(4) : 0); };
  let f; const ask = () => { cancelAnimationFrame(f); f = requestAnimationFrame(draw); };
  new ResizeObserver(ask).observe(main); addEventListener('resize', ask); addEventListener('load', ask); addEventListener('scroll', fill, { passive: true });
  if (document.fonts) document.fonts.ready.then(ask);
  ask();
})();
