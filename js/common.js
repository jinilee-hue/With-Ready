// With Ready — shared helpers for the way in (ready.js) and the home (home.js): storage, escaping, line icons, card text size.
window.WR = (() => {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const svg = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
  const IC = {
    next: svg('<path d="M5 12h13M13 6l6 6-6 6"/>'),
    prev: svg('<path d="M19 12H6M11 6l-6 6 6 6"/>'),
    chevL: svg('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
    chevR: svg('<path d="M9.5 5.5 16 12l-6.5 6.5"/>'),
    map: svg('<path d="M9 4.5 3.8 6.6v13l5.2-2.1 6 2.1 5.2-2.1v-13L15 6.6z"/><path d="M9 4.5v13M15 6.6v13"/>'),
    user: svg('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/>'),
    lock: svg('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
    eye: svg('<path d="M2.8 12s3.4-6.2 9.2-6.2 9.2 6.2 9.2 6.2-3.4 6.2-9.2 6.2S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    key: svg('<circle cx="8" cy="12" r="3.6"/><path d="M11.6 12H21M17.5 12v3.2M20 12v2.4"/>'),
    login: svg('<path d="M13.5 4.5h4A2.5 2.5 0 0 1 20 7v10a2.5 2.5 0 0 1-2.5 2.5h-4"/><path d="M4 12h11M11 8l4 4-4 4"/>'),
    out: svg('<path d="M10.5 4.5h-4A2.5 2.5 0 0 0 4 7v10a2.5 2.5 0 0 0 2.5 2.5h4"/><path d="M9.5 12h10.5M16.5 8l4 4-4 4"/>'),
    cal: svg('<rect x="3.8" y="5.5" width="16.4" height="14.5" rx="3"/><path d="M3.8 10h16.4M8.2 3.6v3.6M15.8 3.6v3.6"/>'),
    menu: svg('<rect x="4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.8"/>'),
    chant: svg('<path d="M4.5 6.5h9a2.5 2.5 0 0 1 2.5 2.5v4a2.5 2.5 0 0 1-2.5 2.5H10l-3.5 3v-3h-2A2.5 2.5 0 0 1 2 13V9a2.5 2.5 0 0 1 2.5-2.5z"/><path d="M19 8.5c1.2.9 2 2.3 2 3.9s-.8 3-2 3.9"/>'),
    abc: svg('<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/><path d="M9 9.5l10-2"/>'),
    letter: svg('<path d="M3.5 18.5 8 5.5h1l4.5 13M5.2 14h6.6"/><path d="M20.5 18.5V13a2.8 2.8 0 0 0-5.3-1.2M20.5 15.6c-.6-.4-1.4-.6-2.3-.6-1.7 0-2.9.9-2.9 2s1 1.9 2.4 1.9c1.2 0 2.2-.6 2.8-1.5"/>'),
    game: svg('<path d="M7 8h10a4 4 0 0 1 3.9 4.9l-.9 3.6a2.3 2.3 0 0 1-4 .8L14.6 16H9.4L8 17.3a2.3 2.3 0 0 1-4-.8l-.9-3.6A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3M15.5 11.5h.01M17.5 13.5h.01"/>'),
    play: '<svg viewBox="0 0 24 24" class="fill"><path d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10-6.4c.6-.4.6-1.3 0-1.7l-10-6.4C8.9 4.3 8 4.8 8 5.6z"/></svg>',
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    join: svg('<circle cx="10" cy="8.5" r="3.6"/><path d="M3.5 20c1.1-3.4 3.7-5.1 6.5-5.1 1.3 0 2.5.3 3.6.9M18.5 13.5v6M15.5 16.5h6"/>'),
    phone: svg('<rect x="7" y="2.8" width="10" height="18.4" rx="2.6"/><path d="M10.6 17.6h2.8"/>'),
    child: svg('<circle cx="12" cy="7.6" r="3.4"/><path d="M6 20.5c.6-3.6 3-5.6 6-5.6s5.4 2 6 5.6M9.6 4.8c.8-.9 1.6-1.3 2.4-1.3"/>'),
    naver: '<svg viewBox="0 0 24 24" class="fill"><path d="M14.8 12.6 8.9 4H4v16h5.2v-8.6L15.1 20H20V4h-5.2z"/></svg>',
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    kakao: '<svg viewBox="0 0 24 24" class="fill"><path d="M12 4C6.9 4 2.8 7.2 2.8 11.2c0 2.6 1.7 4.8 4.3 6.1l-1 3.6c-.1.4.3.7.6.5l4.3-2.9c.3 0 .7.1 1 .1 5.1 0 9.2-3.2 9.2-7.2S17.1 4 12 4z"/></svg>',
    apple: '<svg viewBox="0 0 24 24" class="fill"><path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.2.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2-1.1 2.8-2.3.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.6zM14.1 5.9c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.7-1 2.8 1 .1 2.1-.5 2.7-1.3z"/></svg>',
  };
  IC.star = '<svg viewBox="0 0 24 24" class="fill"><path d="M12.79 4.95 L14.06 7.90 Q14.65 9.26 16.11 9.39 L19.32 9.69 Q21.32 9.87 19.81 11.20 L17.39 13.32 Q16.28 14.29 16.61 15.73 L17.32 18.87 Q17.76 20.83 16.03 19.80 L13.27 18.15 Q12.00 17.40 10.73 18.15 L7.97 19.80 Q6.24 20.83 6.68 18.87 L7.39 15.73 Q7.72 14.29 6.61 13.32 L4.19 11.20 Q2.68 9.87 4.68 9.69 L7.89 9.39 Q9.35 9.26 9.94 7.90 L11.21 4.95 Q12.00 3.10 12.79 4.95Z"/></svg>';
  const fsOf = name => Math.min(13, 84 / Math.max(5, name.length * .56)).toFixed(2) + 'cqw';   // card title size by length (With Family D)
  const shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
  const WEEKC = ['var(--k-blue)', 'var(--k-pink)', 'var(--k-orange)', 'var(--k-purple)', 'var(--k-teal)', 'var(--k-coral)', 'var(--k-green)'];   // one colour per week
  // the school flag, drawn sharp over the winter village picture (user 2026-12-24: baked into the 1536 × 1024 picture its edge looked
  // smeared): a small 4× sprite (POLY blue + Poly wordmark) laid over the picture with the same cover geometry; fy = background-position y
  const VFLAG = { src: 'assets/img/winter/flag-village.webp?v=1', box: [1016, 180, 46, 33] };   // x, y, w, h in picture px (1536 × 1024)
  // and the warm lights of the village (user 2026-12-24: "집에 불빛이 은은하게"): [x, y, size, lamp?] in picture px — windows breathe, the lamp flickers
  const VGLOW = [[282, 299, 120], [196, 472, 96], [288, 490, 74], [361, 474, 96], [1400, 380, 84], [1356, 505, 84], [1488, 433, 150, 1]];
  function coverFlag(host, fy = .5) {
    const img = document.createElement('img'); img.className = 'cover-flag'; img.src = VFLAG.src; img.alt = ''; img.draggable = false;
    const gl = VGLOW.map(([, , , lamp], i) => { const g = document.createElement('i'); g.className = 'wglow' + (lamp ? ' lamp' : ''); g.style.setProperty('--d', (i * -1.3).toFixed(1) + 's'); return g; });
    host.prepend(img, ...gl);
    const fit = () => { const W = host.clientWidth, H = host.clientHeight; if (!W || !H) return;
      const s = Math.max(W / 1536, H / 1024), ox = (W - 1536 * s) / 2, oy = (H - 1024 * s) * fy, [x, y, w, h] = VFLAG.box;
      img.style.cssText = `left:${ox + x * s}px;top:${oy + y * s}px;width:${w * s}px;height:${h * s}px`;
      VGLOW.forEach(([gx, gy, gs], i) => { gl[i].style.left = ox + gx * s + 'px'; gl[i].style.top = oy + gy * s + 'px'; gl[i].style.width = gl[i].style.height = gs * s + 'px'; }); };
    new ResizeObserver(fit).observe(host); fit(); return fit;
  }
  // the friends come alive a little (user 2026-12-26: "캐릭터들도 간단한 모션"): now and then one of them hops or wiggles, a tap makes
  // it jump. Motions are WAAPI transforms, so they ride on top of the CSS sway / breathe the friends already have.
  const MOVES = {
    hop: [[{ transform: 'none' }, { transform: 'translateY(3px) scale(1.06, .92)', offset: .18 }, { transform: 'translateY(-26px) scale(.96, 1.05)', offset: .5 },
      { transform: 'translateY(2px) scale(1.04, .96)', offset: .8 }, { transform: 'none' }], 650],
    wiggle: [[{ transform: 'none' }, { transform: 'rotate(-7deg)', offset: .2 }, { transform: 'rotate(6deg)', offset: .45 }, { transform: 'rotate(-4deg)', offset: .7 }, { transform: 'none' }], 780],
    jump: [[{ transform: 'none' }, { transform: 'translateY(4px) scale(1.1, .88)', offset: .15 }, { transform: 'translateY(-58px) scale(.94, 1.08) rotate(-6deg)', offset: .48 },
      { transform: 'translateY(3px) scale(1.08, .9)', offset: .8 }, { transform: 'none' }], 820] };
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  function move(el, kind = 'hop') {
    if (RMQ.matches || !el || el.getAnimations().some(a => !(a instanceof CSSAnimation) && a.playState === 'running')) return;
    const [k, d] = MOVES[kind]; return el.animate(k, { duration: d, easing: 'cubic-bezier(.3, 0, .4, 1)' });
  }
  function liven(list, { every = 6500, ok = () => true } = {}) {   // list() → the friends on screen now; a small hop now and then (no side-to-side)
    setInterval(() => {
      if (document.hidden || !ok()) return;
      const els = list().filter(e => e.offsetParent && e.getBoundingClientRect().width); if (!els.length) return;
      move(els[Math.floor(Math.random() * els.length)], 'hop');
    }, every);
  }
  // the friends blink (user 2026-12-26: "눈이나 표정이 자연스럽게"): their picture swaps to half-closed → closed → half-closed eyes and back
  // (frames painted from each picture: assets/img/chars/<name>-blink1|2.webp), every 2–6 s at random, now and then twice in a row
  const BLINKS = /(tata-jump|tata-stand|bobo-point|nunu-book)\.webp/, blinking = new WeakSet();
  function blink(img) {
    if (!img || blinking.has(img)) return; const open = img.getAttribute('src'); if (!BLINKS.test(open)) return;
    blinking.add(img); const f1 = open.replace('.webp', '-blink1.webp'), f2 = open.replace('.webp', '-blink2.webp');
    [f1, f2].forEach(u => { const i = new Image(); i.src = u; });   // ready before the first blink
    const once = async () => { const st = ms => new Promise(r => setTimeout(r, ms));
      img.src = f1; await st(50); img.src = f2; await st(85); img.src = f1; await st(50); img.src = open; };
    const loop = async () => {
      if (!img.isConnected) { blinking.delete(img); return; }
      if (!RMQ.matches && !document.hidden && img.offsetParent) { await once(); if (Math.random() < .2) { await new Promise(r => setTimeout(r, 140)); await once(); } }
      setTimeout(loop, 2000 + Math.random() * 4000);
    };
    setTimeout(loop, 600 + Math.random() * 2500);
  }
  return { get, put, esc, svg, IC, fsOf, shake, WEEKC, coverFlag, move, liven, blink };
})();
