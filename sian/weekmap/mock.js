// 주차별 시안 (2026-12-23) — shared: header, the 7 weeks from js/data.js, letters, the NEW pin. Week 3 = this week (as in the demo).
(() => {
  const { IC, WEEKC } = WR, CUR = 3;
  const weeks = WR_DATA.weeks.map(w => {
    const cnt = {}; w.items.forEach(i => cnt[i.cat] = (cnt[i.cat] || 0) + 1);
    return { ...w, L: w.letters.map(x => x[0].toLowerCase()), st: w.n < CUR ? 'done' : w.n === CUR ? 'now' : 'lock', c: WEEKC[w.n - 1], cnt };
  });
  const head = `<header class="htop"><wr-brand class="hbrand" kind="lock" size="40" word="24"></wr-brand>
    <div class="seg"><button class="on">${IC.cal}<span>주차별</span></button><button>${IC.menu}<span>메뉴별</span></button></div>
    <div class="hwho"><span class="hchip">${IC.user}<span>Guest</span></span><button class="hout">${IC.out}</button></div></header>`;
  const letter = l => `<img class="lt" src="../../assets/img/letters/${l}.webp" alt="${l.toUpperCase()}" draggable="false">`;
  const img = p => `../../assets/img/${p}`;
  const PIN = `<span class="new pin" aria-label="NEW"><i class="pin-sh"></i><svg viewBox="0 0 64 80" aria-hidden="true"><defs>
      <radialGradient id="pinBody" cx="30%" cy="20%" r="90%"><stop offset="0" style="stop-color:color-mix(in srgb, var(--k-pink), #fff 55%)"/><stop offset=".34" style="stop-color:var(--k-pink)"/><stop offset=".78" style="stop-color:color-mix(in srgb, var(--k-pink), #000 20%)"/><stop offset="1" style="stop-color:color-mix(in srgb, var(--k-pink), #000 36%)"/></radialGradient>
      <linearGradient id="pinDisc" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#fff"/><stop offset="1" style="stop-color:color-mix(in srgb, var(--k-pink), #fff 80%)"/></linearGradient>
      <filter id="pinSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4"/></filter></defs>
    <path d="M32 3C16.5 3 4 15.3 4 30.6 4 50.5 32 77 32 77s28-26.5 28-46.4C60 15.3 47.5 3 32 3z" fill="url(#pinBody)"/>
    <ellipse cx="19" cy="15.5" rx="10.5" ry="5.5" transform="rotate(-38 19 15.5)" fill="#fff" opacity=".75" filter="url(#pinSoft)"/>
    <path d="M51 44c-3 8-9 16-15 23" fill="none" style="stroke:color-mix(in srgb, var(--k-pink), #fff 40%)" stroke-width="2.6" stroke-linecap="round" opacity=".55" filter="url(#pinSoft)"/>
    <circle cx="32" cy="32.6" r="19.6" style="fill:color-mix(in srgb, var(--k-pink), #000 45%)" opacity=".3" filter="url(#pinSoft)"/>
    <circle cx="32" cy="30.4" r="19.4" fill="url(#pinDisc)"/>
    <ellipse cx="25.5" cy="20" rx="7" ry="3.2" transform="rotate(-24 25.5 20)" fill="#fff" opacity=".9" filter="url(#pinSoft)"/>
    <text x="32" y="35.3" text-anchor="middle">NEW</text></svg></span>`;
  // the design box keeps its 1248 × 768 layout and scales to the canvas
  const fit = () => { const f = document.querySelector('.fs'), s = document.querySelector('.stage'); if (s) s.style.setProperty('--k', Math.min(f.clientWidth / 1248, f.clientHeight / 768)); };
  addEventListener('resize', fit);
  // Catmull-Rom through points → SVG path
  const smooth = P => P.reduce((d, p, i) => { if (!i) return `M${p[0]} ${p[1]}`; const a = P[i - 2] || P[i - 1], b = P[i - 1], c = p, e = P[i + 1] || p;
    return d + ` C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`; }, '');
  window.MK = { weeks, CUR, IC, head, letter, img, PIN, fit, smooth };
})();
