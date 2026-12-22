// With Ready — home. 7 weeks from Mon 2027-01-11, seen 주차별 (by week) or 메뉴별 (by menu); chants, Alphabet Songs, Letter Songs
// and G-Learning games only — no worksheets, no parent pages (user 2026-12-22).
//   주차별 = box (decided 2026-12-22); ?wk=road · ?wk=tiles keep the other looks for comparing. box and road are a MAP first that fills
//   the screen (user 2026-12-22): box = 7 gift boxes standing like houses along a path in Alphabet Land, road = 7 stops the friends
//   hop along. Tapping one opens that week's screen (back: 전체 주차). Compare pages: weeks.html, bg.html.
//   A week's content is ONE sideways-swiped row, not split by menu (user 2026-12-22).
//   메뉴별: Chant and G-Learning = one plain row · Alphabet Song = a TV with channels · Letter Song = A–Z blocks. No week labels.
//   Seen it: the friend on a card stamps its face on it when the player closes; a finished week gets a short cheer.
// Storage (this browser only): wr.view (week|menu), wr.done {url: time}, wr.opened {week: true} (unboxed), wr.cheer {week: true}.
// Test links: ?week=N (be in week N) · ?wk=tiles|box|road · ?view=week|menu · ?demo (Guest + some weeks already watched)
window.WRHome = (() => {
  const { get, put, esc, IC, fsOf, shake, WEEKC } = WR;
  const D = window.WR_DATA, VIEW = 'wr.view', DONE = 'wr.done', OPENED = 'wr.opened', CHEERED = 'wr.cheer';
  const CATS = [
    { k: 'chant', name: 'Chant', c: 'var(--k-pink)', ic: IC.chant },
    { k: 'abc', name: 'Alphabet Song', c: 'var(--k-blue)', ic: IC.abc },
    { k: 'letter', name: 'Letter Song', c: 'var(--k-orange)', ic: IC.letter },
    { k: 'game', name: 'G‑Learning', c: 'var(--k-green)', ic: IC.game },   // non-breaking hyphen: never "G-" / "Learning"
  ];
  const CAT = Object.fromEntries(CATS.map(c => [c.k, c]));
  const FRIENDS = ['bobo', 'tata', 'nunu'];
  D.weeks.forEach(w => w.items.forEach((x, i) => { x.w = w.n; x.peek = FRIENDS[(CATS.findIndex(c => c.k === x.cat) + i) % 3]; }));
  const ALL = D.weeks.flatMap(w => w.items);
  const q = new URLSearchParams(location.search);
  const WK = ['tiles', 'box', 'road'].includes(q.get('wk')) ? q.get('wk') : 'box';   // 주차별 = A gift boxes (user 2026-12-22); ?wk=road|tiles keep the others
  const MAP = WK === 'box' || WK === 'road';   // a map first, then the week's own screen

  // which weeks are open: up to this week (before 1/11 the first week is open as a preview; after the 7th all stay open)
  const since = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(D.start + 'T00:00:00')) / 864e5);
  // DEMO_WEEK: for demos the app behaves as if it were this week (user 2026-12-22: "실제 지금 3주차까지 시연하게 열어줘").
  // Set it to 0 to go back to the real dates. ?week=N still wins.
  const DEMO_WEEK = 3;
  const cur = Math.min(D.weeks.length, Math.max(1, +q.get('week') || DEMO_WEEK || (since < 0 ? 1 : Math.floor(since / 7) + 1)));
  const isOpen = n => n <= cur;
  const done = () => get(DONE, {});
  const seen = x => !!done()[x.url];
  // which boxes were opened: in demo mode only for this visit (user 2026-12-22: "2주차까지 열어놓고 3주차 열게끔" — every reload shows
  // week 3 still tied up, ready to be opened again); otherwise kept in wr.opened
  const openedNow = {};
  const opened = () => DEMO_WEEK ? openedNow : get(OPENED, {});
  const markOpened = n => { if (DEMO_WEEK) openedNow[n] = true; else { const o = get(OPENED, {}); o[n] = true; put(OPENED, o); } };
  const unboxed = n => n < cur || !!opened()[n];
  // ?demo on a fresh browser: the weeks before this one already (mostly) watched, so the stickers show
  if (q.has('demo') && !Object.keys(done()).length) {
    const d = {}; D.weeks.filter(w => w.n < cur).forEach(w => w.items.forEach((x, i) => { if (w.n < cur - 1 || i % 3 !== 2) d[x.url] = 1; })); put(DONE, d);
  }

  let root, opts, view = ['week', 'menu'].includes(q.get('view')) ? q.get('view') : get(VIEW, 'week') === 'menu' ? 'menu' : 'week';
  let selWeek = cur, selCat = 'chant', tvIdx = 0, stampUrl = null, phone = false, listOpen = false, busy = false;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = s => root.querySelector(s) || document.querySelector(s), $$ = s => [...root.querySelectorAll(s)];

  // ---------------------------------------------------------------- pieces
  // what was watched / played gets a check badge (user 2026-12-22 — it was the friend's face stamped on the card)
  const sticker = () => `<span class="seen-b" title="봤어요"><i>${IC.check}</i></span>`;   // the check only — no words (user 2026-12-22)
  // i = place in its row: earlier cards sit on top, so the friend leaning out of a card's right edge isn't covered by the next card
  // (user 2026-12-22: the hands were cut)
  // Letter Song cards (user 2026-12-22, 1안): the letter itself as a character (Figma AI 132:2–132:11, cut by letters/cut_letters.py into
  // assets/img/letters/a…z.webp) on the card instead of a video still
  const letterCard = (x, i) => {
    const lock = !isOpen(x.w), l = x.name[1];
    return `<button class="card${lock ? ' lock' : ''}${seen(x) ? ' isdone' : ''}" data-url="${esc(x.url)}" style="z-index:${200 - i}" aria-label="Letter Song ${x.name} ${esc(x.sub)}${lock ? ' (잠김)' : ''}">
      <div class="face isletter" style="--c:var(--k-purple)">
        <img class="lt-char" src="assets/img/letters/${l}.webp" alt="" draggable="false">
        ${lock ? `<span class="tag">${IC.lock}${D.weeks[x.w - 1].open}</span>` : ''}${sticker(x)}
        <div class="ctext"><small>${esc(x.sub)}</small><b>${x.name}</b>
          <div class="meta">${IC.play}<b>Watch</b></div></div></div></button>`;
  };
  // G-Learning cards: each game's own tutor leans on its card (user 2026-12-22) — copied from the game folders into assets/img/tutors
  const TUTOR = { 'Toy Catch': 'tutors/monkey', 'Croco Phonics': 'tutors/croc', 'Eye Catch': 'tutors/monster', 'Magic Block': 'tutors/fox',
    'Phonics Puzzle': 'tutors/bunny', 'Phonics Run': 'chars/tata-jump', 'Phonics Match': 'tutors/fuzz' };
  const card = (x, i = 0) => {
    if (x.cat === 'letter') return letterCard(x, i);
    const lock = !isOpen(x.w), cat = CAT[x.cat], tut = x.cat === 'game' && TUTOR[x.name];
    return `<button class="card${lock ? ' lock' : ''}${seen(x) ? ' isdone' : ''}" data-url="${esc(x.url)}" style="z-index:${200 - i}" aria-label="${esc(x.name)}${lock ? ' (잠김)' : ''}">
      <div class="face isphoto" style="--c:${cat.c};--fs:${fsOf(x.name)}"><span class="photo"><img src="assets/thumbs/${x.thumb}" alt="" loading="lazy" draggable="false"></span>
        <img class="peek${tut ? ' tutor' : ''}" src="assets/img/${tut || `chars/${x.peek}-jump`}.webp" alt="" draggable="false">
        ${lock ? `<span class="tag">${IC.lock}${D.weeks[x.w - 1].open}</span>` : ''}${sticker(x)}
        <div class="ctext"><small>${esc(x.sub)}</small><b>${esc(x.name)}</b>
          <div class="meta">${x.cat === 'game' ? IC.game + '<b>Play</b>' : IC.play + '<b>Watch</b>'}</div></div></div></button>`;
  };
  const letters = (w, sm) => `<span class="wls${sm ? ' sm' : ''}">${w.letters.map(l => `<i>${l}</i>`).join('')}</span>`;
  const when = w => isOpen(w.n) ? IC.cal + w.label : IC.lock + w.open + ' 오픈';
  const pct = w => Math.round(w.items.filter(seen).length / w.items.length * 100);
  const weekDone = w => w.items.every(seen);
  // A's gift boxes are pictures now (Figma AI 131:6, cut into back · front · lid, one per week colour — tools in ~/.cache/agent-scratch/with-ready/box)
  // 2026-12-22: sheet upscaled ×4 (Real-ESRGAN) so the boxes stay sharp next to the 4× Alphabet Land picture. Frame is still 380∶470.
  // Ribbon bounce (week colour on the white bow) pulled back to gray so the boxes sit quieter on Alphabet Land.
  const BOXC = ['blue', 'pink', 'orange', 'purple', 'teal', 'coral', 'green'];   // = WEEKC
  // friends peeking out of an opened box (user 2026-12-22): their own heads, eyes just over the front wall, pupils rolling left / right.
  // PEEK = each head's picture ratio, where its eyes end (% of its height) and the eye / pupil boxes (made by peek/make_peek.py)
  const PEEK = {"bobo": {"ar": 0.9672, "eyeBottom": 67.53, "eyes": [{"x": 37.73, "y": 45.26, "w": 19.24, "h": 22.27, "pw": 53.9, "ph": 55.7, "px": 72.1, "py": 50.8}, {"x": 71.69, "y": 44.16, "w": 17.36, "h": 22.27, "pw": 55.4, "ph": 54.9, "px": 32.1, "py": 52.9}]}, "tata": {"ar": 1.0242, "eyeBottom": 65.15, "eyes": [{"x": 26.04, "y": 44.85, "w": 18.05, "h": 20.3, "pw": 54.1, "ph": 59.7, "px": 73.0, "py": 55.2}, {"x": 60.06, "y": 44.55, "w": 17.16, "h": 19.7, "pw": 55.2, "ph": 58.5, "px": 27.6, "py": 58.5}]}, "nunu": {"ar": 1.0492, "eyeBottom": 71.98, "eyes": [{"x": 34.12, "y": 52.27, "w": 16.43, "h": 17.61, "pw": 50.5, "ph": 57.0, "px": 65.9, "py": 60.8}, {"x": 66.42, "y": 54.17, "w": 16.78, "h": 17.81, "pw": 49.5, "ph": 57.4, "px": 31.2, "py": 59.6}]}};
  const peekHTML = (f, j, n) => { const P = PEEK[f], hw = [46, 38, 31][n - 1], cx = [[50], [33, 67], [26, 50, 74]][n - 1][j];
    const top = 42.05 - P.eyeBottom / 100 * hw / P.ar + .6;   // cqw of the box: its front wall starts at 42.05cqw (34% of the 380×470 frame)
    return `<span class="pk" style="left:${cx - hw / 2}cqw;top:${top.toFixed(2)}cqw;width:${hw}cqw;--d:${(j * -1.4).toFixed(1)}s;--pd:${(j * 1.05).toFixed(2)}s"><img src="assets/img/peek/${f}.webp?v=3" alt="" draggable="false">${P.eyes.map(e =>
      `<i class="pk-eye" style="left:${e.x}%;top:${e.y}%;width:${e.w}%;height:${e.h}%"><b style="top:${e.py}%;width:${e.pw}%;height:${e.ph}%;--lo:${(e.pw / 2 + 3).toFixed(1)}%;--hi:${(100 - e.pw / 2 - 3).toFixed(1)}%"></b></i>`).join('')}</span>`; };
  const CLOUD = '<svg viewBox="0 0 120 70"><path d="M30 64C14 64 4 54 6 42s14-18 24-15c2-14 14-24 29-22 13 2 21 11 23 22 4-6 12-8 19-6 11 3 16 13 13 24-2 11-12 19-24 19z"/></svg>';
  const FLAG = '<svg viewBox="0 0 30 44"><path d="M5 42V4" stroke-width="3"/><path d="M6 5h18l-5 7 5 7H6z" class="fl"/></svg>';

  // ---------------------------------------------------------------- 주차별: the picker in three looks
  const tilesHTML = () => D.weeks.map(w => { const open = isOpen(w.n);
    return `<button class="wk${w.n === selWeek ? ' sel' : ''}${open ? '' : ' lock'}" data-w="${w.n}">
      ${w.n === cur ? '<span class="new">NEW</span>' : ''}<small>WEEK</small><b>${w.n}</b>
      <span class="wl">${w.letters.map(l => l[0]).join(' ')}</span><span class="wd">${open ? w.label : IC.lock + w.open}</span>
      <i class="bar"><i style="width:${pct(w)}%"></i></i></button>`; }).join('');

  // A · gift boxes: this week's box is tied and wiggles until it is opened; opened boxes collect the friends' stickers
  // this week's box: a soft, puffy map pin (lit from the top left like the boxes and friends) with a white button reading NEW, and its shadow on the lid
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
  const boxesHTML = () => D.weeks.map(w => {
    const open = isOpen(w.n), un = open && unboxed(w.n), c = BOXC[w.n - 1];
    const st = FRIENDS.filter(f => w.items.some(x => seen(x) && x.peek === f));   // the friends who stamped something this week peek out
    return `<button class="gb ${!open ? 'lock' : un ? 'open' : 'shut'}${w.n === selWeek ? ' sel' : ''}${w.n === cur ? ' now' : ''}${weekDone(w) ? ' full' : ''}" data-w="${w.n}" style="--c:${WEEKC[w.n - 1]}" aria-label="Week ${w.n}">
      ${open && !un ? `${PIN}` : ''}
      <span class="gb-art"><span class="gb-glow"></span>
        <img class="gb-back" src="assets/img/box/back-${c}.webp?v=6" alt="" draggable="false">
        <span class="gb-in">${un ? st.map((f, j) => peekHTML(f, j, st.length)).join('') : ''}</span>
        <img class="gb-front" src="assets/img/box/front-${c}.webp?v=6" alt="" draggable="false">
        ${!open ? `<i class="gb-lock">${IC.lock}</i>` : weekDone(w) ? `<i class="gb-star">${IC.star}</i>` : ''}
        <img class="gb-lid" src="assets/img/box/lid-${c}.webp?v=6" alt="" draggable="false"></span>
      <span class="gb-lb"><b><span class="ww">Week </span>${w.n}</b><small>${open ? w.letters.map(l => l[0]).join(' ') : w.open}</small></span></button>`; }).join('');

  // B · the road: 7 stops on a winding path, the three friends stand on the picked week and hop to the next one
  const stopsHTML = () => D.weeks.map(w => { const open = isOpen(w.n), n = w.items.filter(seen).length;
      return `<button class="rs${open ? '' : ' lock'}${w.n === selWeek ? ' sel' : ''}${weekDone(w) ? ' full' : ''}" data-w="${w.n}" style="--c:${WEEKC[w.n - 1]}" aria-label="Week ${w.n}">
        ${weekDone(w) ? `<span class="rs-flag">${FLAG}</span>` : ''}${w.n === cur ? '<span class="new">NEW</span>' : ''}
        <span class="rs-pad"><b>${w.n}</b></span><span class="rs-lb">${w.letters.map(l => l[0]).join(' ')}</span>
        ${n && !weekDone(w) ? `<span class="rs-st"><img src="assets/img/stickers/${w.items.filter(seen).at(-1).peek}.webp" alt="">${n}</span>` : ''}
        ${open ? '' : `<span class="rs-cloud">${CLOUD}<em>${IC.lock}${w.open}</em></span>`}</button>`; }).join('');
  // the map for A and B: a picture (Alphabet Land / the meadow), a winding path drawn on it, the 7 weeks along the path
  const mapHTML = () => `<div class="road${WK === 'box' ? ' land' : ''}" id="road"><div class="rd-bg"><svg class="rd-svg" aria-hidden="true"><path class="rd-way"/><path class="rd-dash"/></svg></div>
    ${WK === 'box' ? boxesHTML() : stopsHTML()}
    ${WK === 'road' ? `<div class="rd-fr" aria-hidden="true">${FRIENDS.map((f, k) => `<img class="rd-f" data-k="${k}" src="assets/img/chars/${f}-jump.webp" alt="">`).join('')}</div>` : ''}</div>`;

  let RD = null;   // map geometry: { path, stops: [length at each stop], gap / lift / hop for the friends }
  function layoutMap() {
    const road = $('#road'); if (!road) return;
    const land = WK === 'box', n = D.weeks.length;
    // the map is the whole screen (user 2026-12-22: "풀 화면으로 배경"), the header lies on it: keep the weeks below the header
    const W = road.clientWidth, H = road.clientHeight, vert = H > W * 1.15, hdr = $('.htop').getBoundingClientRect().bottom - road.getBoundingClientRect().top;
    const items = [...road.querySelectorAll('[data-w]')], drop = phone ? 8 : 14;
    const artB = b => { const a = b.querySelector('.gb-art'); return a.offsetTop + a.offsetHeight; };   // a box's height above its point
    // room a box needs above its point: the box + the NEW pin floating over this week's box (when the pin sits above it)
    const need = b => { const p = b.querySelector('.new.pin'); return artB(b) + (p && getComputedStyle(p).bottom !== 'auto' ? Math.max(0, p.offsetHeight - 16 - p.offsetTop * 0) - 6 : 0); };
    const above = land ? Math.max(...items.map(need)) + drop : (phone ? 56 : 76);   // room a week needs above its point (a box / the friends)
    // spacing follows the sizes: this week's box is twice as big (user 2026-12-22), so its neighbours step aside instead of overlapping it
    const sz = items.map(b => land ? (vert ? b.offsetHeight : b.offsetWidth) : 1);
    const gaps = sz.slice(1).map((v, i) => (sz[i] + v) / 2), tot = gaps.reduce((a, v) => a + v, 0), at = [0];
    gaps.forEach(g => at.push(at[at.length - 1] + g / tot));
    let P;
    if (vert && land) {   // portrait A: boxes zig-zag down in two columns that reach the screen's sides (user 2026-12-22: use the full
      // width on phones). A box must clear the one two places above it (same column) — and the one just above when the two are too wide
      // to pass side by side. The boxes get the biggest size (--bk) at which all seven still fit the screen's height
      const side = 14; let y = [], ws = [];
      const lay = k => {
        road.style.setProperty('--bk', k.toFixed(3));
        const hs = items.map(need), lb = items.map(b => b.offsetHeight - artB(b)); ws = items.map(b => b.offsetWidth);
        const t = Math.max(H * .26, hdr + hs[0] + drop), bot = H - 24 - lb[n - 1];
        y = [t]; for (let i = 1; i < n; i++) y[i] = Math.max(y[i - 1] + (ws[i - 1] + ws[i] > W - 2 * side ? lb[i - 1] + hs[i] + drop + 4 : 24),
          i > 1 ? y[i - 2] + lb[i - 2] + hs[i] + drop + 4 : 0);
        return bot - y[n - 1];   // room left (< 0: doesn't fit)
      };
      let k = 1, room = lay(k);
      while (room < 0 && k > .42) { k -= .04; room = lay(k); }
      y = y.map((v, i) => v + room * i / (n - 1));   // spread the room that's left
      P = y.map((v, i) => [i % 2 ? W - side - ws[i] / 2 : side + ws[i] / 2, v]);   // left boxes against the left side, right ones against the right
    } else if (vert) {   // portrait: the path winds down the screen, left / right
      road.style.removeProperty('--bk');
      const t = Math.max(H * (land ? .3 : .1), hdr + above), b = H * .88, ax = W * .2, mx = W / 2;
      P = D.weeks.map((w, i) => [mx + (i % 2 ? ax : -ax), t + at[i] * (b - t)]);
    } else {
      road.style.removeProperty('--bk');      // landscape: across the open lawn, gently up and down, under the sky (user 2026-12-22: a big wave made the road stand up like
                  // a graph, and it ran over the grass, trees and letters at the edges)
      const base = Math.max(70, W * .12), padL = Math.max(base, sz[0] / 2 + 12), padR = Math.max(base, sz[n - 1] / 2 + 12);
      const amp = H * .07, mid = Math.min(H - amp - 60, Math.max(H * (land ? .7 : .66), hdr + above + amp));
      P = D.weeks.map((w, i) => [padL + at[i] * (W - padL - padR), mid + (i % 2 ? -amp : amp)]);
    }
    const pts = P;   // the path starts at week 1 and ends at week 7 — it no longer runs off over the pictures at the edges
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {   // Catmull-Rom through every point → cubic Béziers
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
    }
    const svg = road.querySelector('.rd-svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
    const path = svg.querySelector('.rd-way'), len = path.getTotalLength();
    const stops = P.map(([x, y]) => { let best = 0, bd = 1e9; for (let L = 0; L <= len; L += 2) { const p = path.getPointAtLength(L), dd = (p.x - x) ** 2 + (p.y - y) ** 2; if (dd < bd) { bd = dd; best = L; } } return best; });
    road.querySelectorAll('[data-w]').forEach((b, i) => {
      b.style.left = P[i][0] + 'px';
      if (!land) { b.style.top = P[i][1] + 'px'; return; }
      b.style.top = (P[i][1] - artB(b) - drop) + 'px';   // A: the box stands at the far edge of the path, like a house by the road
    });
    RD = { path, stops, gap: phone ? 26 : 44, lift: phone ? 9 : 16, hop: phone ? 16 : 28 };
    placeFriends(stops[selWeek - 1], 0, 1);
  }
  function placeFriends(L, hop, dir) {
    if (!RD) return;
    $$('.rd-f').forEach(img => {
      const k = +img.dataset.k, p = RD.path.getPointAtLength(Math.max(0, L - k * RD.gap));
      const y = hop ? -Math.abs(Math.sin(hop + k * .7)) * RD.hop : 0;
      img.style.transform = `translate(${p.x}px, ${p.y + y - RD.lift}px) translate(-50%, -96%) scaleX(${dir})`;   // feet on the stop's top
      img.style.zIndex = 10 - k;
    });
  }
  function hopTo(n, then) {
    const from = RD.stops[selWeek - 1], to = RD.stops[n - 1], steps = Math.abs(n - selWeek), dir = to < from ? -1 : 1;
    const T = Math.min(1800, 260 + steps * 340), t0 = performance.now();
    $('#road').classList.add('moving');
    const tick = now => {
      const t = Math.min(1, (now - t0) / T), e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      placeFriends(from + (to - from) * e, t < 1 ? Math.PI * steps * 2 * e + .001 : 0, t < 1 ? dir : 1);
      if (t < 1) requestAnimationFrame(tick); else { $('#road').classList.remove('moving'); then(); }
    };
    requestAnimationFrame(tick);
  }

  // a week's content: ONE row, swiped sideways — no menu sections (user 2026-12-22). Arrows for a mouse. On a map look it is a screen
  // of its own, with 전체 주차 back to the map.
  function weekSecsHTML() {
    const w = D.weeks[selWeek - 1], rail = `<div class="rail" id="hRail" data-k="w${w.n}">${w.items.map(card).join('')}</div>` + RNAV;
    if (!MAP) return `<div class="whead"><h2>Week ${w.n}</h2>${letters(w)}<span class="wdate">${when(w)}</span></div>` + rail;
    // a map look's week screen (user 2026-12-22): [전체 = the map] [◀] Week n / letters · dates [▶] in the middle, the same tiles as the
    // 메뉴별 icons; the next week shows a lock until it opens
    const nx = D.weeks[w.n], nxLock = nx && !isOpen(nx.n);
    return `<div class="whead wnavs">
        <button class="wn" id="wnAll" aria-label="전체 주차" title="전체 주차">${IC.map}</button>
        <div class="wgroup"><button class="wn" id="wnPrev" aria-label="이전 주" title="이전 주"${w.n > 1 ? '' : ' disabled'}>${IC.chevL}</button>
        <div class="wtitle"><h2>Week ${w.n}</h2><span class="wsub">${w.letters.map(l => l[0]).join(' ')} · ${w.label}</span></div>
        <button class="wn${nxLock ? ' lock' : ''}" id="wnNext" aria-label="다음 주" title="${nxLock ? nx.open + ' 오픈' : '다음 주'}"${nx ? '' : ' disabled'}>${IC.chevR}${nxLock ? `<i class="wn-lock">${IC.lock}</i>` : ''}</button></div>
      </div>` + rail;
  }
  // the row's ← → (for a mouse) sit under the cards, in the middle — on every row (user 2026-12-22)
  const RNAV = `<div class="rnav"><button class="rn" data-d="-1" aria-label="이전">${IC.prev}</button><button class="rn" data-d="1" aria-label="다음">${IC.next}</button></div>`;
  function railNav() {
    const r = $('#hRail'); if (!r) return;
    const nav = $$('.rn'), upd = () => { const max = r.scrollWidth - r.clientWidth - 2; nav.forEach(b => b.disabled = +b.dataset.d < 0 ? r.scrollLeft <= 2 : r.scrollLeft >= max); };
    r.onscroll = upd; upd();
    nav.forEach(b => b.onclick = () => r.scrollBy({ left: +b.dataset.d * Math.max(200, r.clientWidth * .75), behavior: 'smooth' }));
    let drag = null;   // a mouse can drag the row too (fingers swipe it natively); a drag never counts as a tap on a card
    r.onpointerdown = e => { if (e.pointerType === 'mouse' && !e.button) drag = { x: e.clientX, s: r.scrollLeft, on: false, id: e.pointerId }; };
    r.onpointermove = e => { if (!drag) return; const dx = e.clientX - drag.x;
      if (!drag.on && Math.abs(dx) > 6) { drag.on = true; r.setPointerCapture(drag.id); r.classList.add('dragging'); }
      if (drag.on) r.scrollLeft = drag.s - dx; };
    r.onpointerup = r.onpointercancel = () => { if (!drag) return; if (drag.on) { r.dataset.dragged = 1; setTimeout(() => delete r.dataset.dragged, 0); } drag = null; r.classList.remove('dragging'); };
    r.addEventListener('click', e => { if (r.dataset.dragged) { e.stopPropagation(); e.preventDefault(); } }, true);
  }

  // ---------------------------------------------------------------- 메뉴별: a board per menu — no week labels here (user 2026-12-22),
  // the menu's content just runs on in order; a locked item still shows its opening date
  function boardHTML() {
    // Letter Song: one row of letter-character cards like Chant / G-Learning (user 2026-12-22 — was the A–Z block board)
    // every menu (Chant · Alphabet Song · Letter Song · G-Learning) = ONE plain row swiped sideways, like 주차별 — no stage / shelf / TV
    // (user 2026-12-22: "틀에 넣으니까 이상해", then "Alphabet Song도 다른 ui와 통일")
    return `<div class="rail" id="hRail" data-k="${selCat}">${ALL.filter(x => x.cat === selCat).map(card).join('')}</div>` + RNAV;
  }

  // ---------------------------------------------------------------- draw
  function draw({ fly } = {}) {
    $$('.seg [data-view]').forEach(b => { const on = b.dataset.view === view; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const pick = $('#hPick'), secs = $('#hSecs');
    const r0 = $('#hRail'), keep = r0 && r0.dataset.k === (view === 'week' ? 'w' + selWeek : selCat) ? r0.scrollLeft : 0;   // same row redrawn (player closed): stay where you were
    const c0 = $('#hSecs .chs'), chKeep = c0 ? c0.scrollTop : 0;   // the channel list keeps its place when a channel is tuned
    if (view === 'week') {
      const map = MAP && !listOpen; root.classList.toggle('mapmode', map);
      pick.className = 'pick week wk-' + WK + (MAP ? (map ? ' map' : ' list') : '');
      pick.innerHTML = map ? mapHTML() : MAP ? '' : tilesHTML();
      secs.className = MAP ? 'secs wl' : 'secs wt';   // wl = a map look's week screen (bigger cards: no tiles above), wt = under the week tiles
      secs.innerHTML = map ? '' : weekSecsHTML();
      if (map) layoutMap();
    } else {
      root.classList.remove('mapmode');
      pick.className = 'pick menu';
      pick.innerHTML = CATS.map(c => `<button class="ct${c.k === selCat ? ' sel' : ''}" data-cat="${c.k}"><i>${c.ic}</i><b>${c.name}</b></button>`).join('');   // icon + its name under it (names back, user 2026-12-22)
      secs.className = 'secs m-' + selCat;
      secs.innerHTML = `<div class="whead"><h2>${CAT[selCat].name}</h2></div>` + boardHTML();   // title in navy like the 메뉴별 switch (user 2026-12-22), not the menu colour
    }
    if (keep && $('#hRail')) $('#hRail').scrollLeft = keep;
    if (chKeep && $('#hSecs .chs')) $('#hSecs .chs').scrollTop = chKeep;
    fitTV();
    railNav();
    bind();
    if (fly) flyOut(fly);
    if (stampUrl) { const u = stampUrl; stampUrl = null; stamp(u); }
  }
  const top = () => $('#hBody').scrollTo({ top: 0, behavior: 'smooth' });
  function bind() {
    $$('#hPick [data-w]').forEach(b => b.onclick = () => pickWeek(+b.dataset.w, b));
    $$('#hPick [data-cat]').forEach(b => b.onclick = () => { selCat = b.dataset.cat; draw(); top(); });
    const all = $('#wnAll'); if (all) {
      all.onclick = toMap;
      $('#wnPrev').onclick = () => goWeek(selWeek - 1);
      $('#wnNext').onclick = e => { const b = e.currentTarget; if (b.classList.contains('lock')) shake(b); else goWeek(selWeek + 1); };
    }
    $$('#hSecs .card, #hSecs .lb, #hSecs .tv-play').forEach(b => b.onclick = () => {
      if (b.classList.contains('lock')) { shake(b); return; }
      const x = ALL.find(i => i.url === b.dataset.url); if (x) play(x);
    });
    $$('#hSecs .ch').forEach(b => b.onclick = () => {   // a channel: first tap tunes the TV, a tap on the tuned channel plays it
      if (b.classList.contains('lock')) { shake(b); return; }
      const i = +b.dataset.i; if (i === tvIdx) { play(ALL.find(x => x.url === b.dataset.url)); return; }
      tvIdx = i; draw(); const s = $('#tvScr'); s.classList.add('tune'); setTimeout(() => s.classList.remove('tune'), 420);
    });
  }
  function pickWeek(n, b) {
    if (busy) return;
    if (!isOpen(n)) { shake(b); return; }
    if (WK === 'box') {
      const art = b.querySelector('.gb-art');
      const go = ims => { busy = false; const r = art.getBoundingClientRect(); selWeek = n; listOpen = true; $('#hBody').scrollTo({ top: 0 }); draw({ fly: r }); if (ims) friendsAway(ims); };
      if (!unboxed(n)) markOpened(n);
      if (RM.matches) { go(); return; }
      busy = true;
      if (b.classList.contains('shut')) {   // the first time (user 2026-12-22: more fun): the box shakes and gathers itself, the lid spins off,
        b.classList.add('charge');          // light and stars burst out, the three friends jump out one by one, then the cards pour out
        setTimeout(() => { b.classList.remove('charge'); b.classList.add('popping'); burst(art); const ims = friendsOut(art, FRIENDS); setTimeout(() => go(ims), 1550); }, 520);
      } else {                              // opened before: a hop, that week's friend pops up and waves, then the cards
        b.classList.add('got'); const ims = friendsOut(art, [FRIENDS[(n - 1) % 3]]); setTimeout(() => go(ims), 950);
      }
      return;
    }
    if (WK === 'road') {   // B: the friends hop to the stop, then the week's screen
      busy = true;
      const go = () => setTimeout(() => { busy = false; selWeek = n; listOpen = true; $('#hBody').scrollTo({ top: 0 }); draw(); rise(); }, 180);
      if (RD && n !== selWeek) hopTo(n, go); else go();
      return;
    }
    if (n === selWeek) return;
    selWeek = n; draw(); top();
  }
  const rise = () => $$('#hSecs .card').forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 35, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  function toMap() { listOpen = false; draw(); $('#hBody').scrollTo({ top: 0 }); }
  function goWeek(n) {   // ◀ ▶ on a week's screen
    if (n < 1 || n > D.weeks.length || !isOpen(n)) return;
    if (WK === 'box' && !unboxed(n)) markOpened(n);
    selWeek = n; draw(); rise();
  }
  function flyOut(r) {   // FLIP: every card starts small at the box and lands in its place
    const cx = r.left + r.width / 2, cy = r.top + r.height * .4;
    $$('#hSecs .card').forEach((c, i) => {
      const b = c.getBoundingClientRect();
      if (b.top > innerHeight + 200 || b.left > innerWidth + 40) return;
      c.animate([{ transform: `translate(${cx - b.left - b.width / 2}px, ${cy - b.top - b.height / 2}px) scale(.12) rotate(${(i % 2 ? 1 : -1) * 25}deg)`, opacity: 0 },
        { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: 720, delay: i * 55, easing: 'cubic-bezier(.2,.9,.25,1.05)', fill: 'backwards' });
    });
  }
  // box opening effects — all fixed on <body>, so the scrolling map never clips them
  const centre = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, k: Math.min(2, r.width / 116) }; };
  const fx = (cls, x, y, html = '') => { const d = document.createElement('div'); d.className = 'fx ' + cls; d.style.left = x + 'px'; d.style.top = y + 'px'; d.innerHTML = html; document.body.appendChild(d); return d; };
  function burst(el) {   // light rays, a ring and stars
    const { x, y, k } = centre(el);
    const rays = fx('fx-rays', x, y); rays.style.setProperty('--s', k);
    rays.animate([{ transform: 'translate(-50%, -50%) scale(.2) rotate(0deg)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translate(-50%, -50%) scale(1.5) rotate(50deg)', opacity: 0 }],
      { duration: 1400, easing: 'cubic-bezier(.2, .7, .3, 1)' }).onfinish = () => rays.remove();
    const ring = fx('fx-ring', x, y);
    ring.animate([{ transform: 'translate(-50%, -50%) scale(.2)', opacity: .95 }, { transform: `translate(-50%, -50%) scale(${2.8 * k})`, opacity: 0 }], { duration: 720, easing: 'ease-out' }).onfinish = () => ring.remove();
    const cols = ['var(--gold)', 'var(--k-pink)', 'var(--k-blue)', 'var(--k-teal)', 'var(--k-orange)', 'var(--k-purple)'];
    for (let i = 0; i < 12; i++) {
      const st = fx('fx-star', x, y, IC.star); st.style.color = cols[i % cols.length];
      const a = -Math.PI / 2 + (i / 11 - .5) * 3.4 + (Math.random() - .5) * .3, d = (110 + Math.random() * 90) * k, sz = .6 + Math.random() * .7, rot = (Math.random() - .5) * 500;
      st.animate([{ transform: 'translate(-50%, -50%) scale(.2)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(${sz}) rotate(${rot * .7}deg)`, opacity: 1, offset: .65 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.1}px), calc(-50% + ${Math.sin(a) * d * 1.1 + 40 * k}px)) scale(${sz * .7}) rotate(${rot}deg)`, opacity: 0 }],
        { duration: 1100 + Math.random() * 300, easing: 'cubic-bezier(.15, .8, .3, 1)' }).onfinish = () => st.remove();
    }
    confetti(el, 24);
  }
  function friendsOut(el, who) {   // the friends jump out of the box one after another (squash on landing) and stay up for a moment
    const { x, y, k } = centre(el), spots = who.length === 1 ? [[0, -118]] : [[-122, -104], [0, -168], [122, -104]];
    return who.map((f, i) => {
      const im = document.createElement('img'); im.className = 'fx fx-f'; im.src = `assets/img/chars/${f}-jump.webp`; im.alt = '';
      im.style.left = x + 'px'; im.style.top = y + 'px'; im.style.height = 118 * k + 'px'; document.body.appendChild(im);
      const [dx, dy] = spots[i].map(v => v * k), t = dx < 0 ? -10 : dx > 0 ? 10 : 0; im._to = [dx, dy, t];
      im.animate([{ transform: 'translate(-50%, -30%) scale(.1)', opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * .6}px), calc(-50% + ${dy * 1.3}px)) scale(1.1) rotate(${t * 1.6}deg)`, opacity: 1, offset: .45 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 10 * k}px)) scale(1.08, .9) rotate(${t}deg)`, offset: .72 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${t * .5}deg)`, opacity: 1 }],
        { duration: 760, delay: i * 130, easing: 'cubic-bezier(.25, .8, .3, 1.1)', fill: 'both' });
      if (who.length === 1) im.animate([{ rotate: '0deg' }, { rotate: '-12deg' }, { rotate: '10deg' }, { rotate: '-8deg' }, { rotate: '0deg' }], { duration: 700, delay: 520 });   // a wave
      return im;
    });
  }
  function friendsAway(ims) {   // ... and hop off to the sides while the week's cards fly in
    ims.forEach((im, i) => { const [dx, dy, t] = im._to, s = dx < 0 ? -1 : dx > 0 ? 1 : (i % 2 ? 1 : -1);
      im.animate([{ transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${t * .5}deg)`, opacity: 1 },
        { transform: `translate(calc(-50% + ${dx + s * 70}px), calc(-50% + ${dy - 50}px)) scale(.95) rotate(${s * 14}deg)`, opacity: 1, offset: .4 },
        { transform: `translate(calc(-50% + ${dx + s * 160}px), calc(-50% + ${dy + 260}px)) scale(.6) rotate(${s * 40}deg)`, opacity: 0 }],
        { duration: 680, delay: i * 70, easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' }).onfinish = () => im.remove(); });
  }
  function confetti(from, n = 14) {   // bits burst from the middle of an element (fixed on <body>, so nothing clips them)
    const r = from.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    const cols = ['var(--k-pink)', 'var(--k-blue)', 'var(--k-orange)', 'var(--k-teal)', 'var(--gold)'];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'cf'; s.style.background = cols[i % cols.length]; s.style.left = x0 + 'px'; s.style.top = y0 + 'px';
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, d = 60 + Math.random() * (n > 20 ? 220 : 80);
      document.body.appendChild(s);
      s.animate([{ transform: 'translate(-50%, -50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 40}px)) rotate(${Math.random() * 400}deg) scale(1)`, opacity: 0 }],
        { duration: 760 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => s.remove();
    }
  }

  // ---------------------------------------------------------------- play, then the friend stamps the card
  function play(x) {
    const first = !seen(x);
    const d = done(); d[x.url] = Date.now(); put(DONE, d);
    if (first) stampUrl = x.url;
    $('#plT').textContent = x.name; $('#plF').src = x.url; $('#player').hidden = false;
  }
  function closePlayer() { $('#player').hidden = true; $('#plF').src = 'about:blank'; draw(); }
  function stamp(url) {
    const el = $(`#hSecs [data-url="${CSS.escape(url)}"]:not(.tv-play)`); if (!el) return;
    const st = el.querySelector('.seen-b'); if (!st) return;
    el.classList.add('stamping'); st.classList.add('stamp');
    setTimeout(() => { el.classList.remove('stamping'); st.classList.remove('stamp'); }, 900);
    setTimeout(() => confetti(st, 8), 260);
    const x = ALL.find(i => i.url === url), w = D.weeks[x.w - 1], c = get(CHEERED, {});
    const box = $(`#hPick [data-w="${w.n}"]`); if (box) { box.classList.add('got'); setTimeout(() => box.classList.remove('got'), 700); }
    if (weekDone(w) && !c[w.n]) { c[w.n] = true; put(CHEERED, c); setTimeout(() => cheer(w), 900); }
  }
  function cheer(w) {   // a finished week: the three friends jump up once (no words of praise — With Family rule: praise rarely)
    const el = $('#cheer');
    el.innerHTML = `<div class="ch-in"><div class="ch-fr">${FRIENDS.map((f, i) => `<img src="assets/img/chars/${f}-jump.webp" alt="" style="--i:${i}">`).join('')}</div>
      <b>Week ${w.n}</b><span class="ch-stars">${IC.star}${IC.star}${IC.star}</span></div>`;
    el.hidden = false; confetti(el.querySelector('.ch-in'), 26);
    const bye = () => { el.hidden = true; el.onclick = null; };
    el.onclick = bye; setTimeout(bye, 2800);
  }

  // ---------------------------------------------------------------- mount / enter / fit
  function mount(el, o) {
    root = el; opts = o;
    root.innerHTML = `<header class="htop"><wr-brand id="hBrand" class="hbrand" kind="lock" size="40" word="24"></wr-brand>
        <div class="seg" role="tablist" aria-label="보기 방식">
          <button role="tab" data-view="week">${IC.cal}<span>주차별</span></button><button role="tab" data-view="menu">${IC.menu}<span>메뉴별</span></button></div>
        <div class="hwho"><span class="hchip">${IC.user}<span id="hName"></span></span><button class="hout" id="hOut" aria-label="로그아웃" title="로그아웃">${IC.out}</button></div></header>
      <div class="hbody" id="hBody"><nav class="pick" id="hPick"></nav><div class="secs" id="hSecs"></div></div>`;
    // the player and the cheer live on <body>: inside the screen they would be clipped by its rounded, animated canvas
    const layer = document.createElement('div'); layer.className = 'wr-layer';
    layer.innerHTML = `<div class="player" id="player" hidden><div class="pl-top"><button class="pl-x" id="plX" aria-label="닫기">${IC.close}</button><b id="plT"></b></div>
        <iframe id="plF" title="content" allow="autoplay; fullscreen; microphone; camera" allowfullscreen></iframe></div>
      <div class="cheer" id="cheer" hidden></div>`;
    document.body.appendChild(layer);
    $('#hOut').onclick = () => o.logout();
    $$('.seg [data-view]').forEach(b => b.onclick = () => {
      if (view === b.dataset.view) { if (view === 'week' && listOpen) toMap(); return; }   // 주차별 again on a week's screen = back to the map
      view = b.dataset.view; put(VIEW, view); draw(); $('#hBody').scrollTo({ top: 0 }); });
    $('#plX').onclick = closePlayer;
    addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#player').hidden) closePlayer(); });
    tvIdx = Math.max(0, ALL.filter(x => x.cat === 'abc').findIndex(x => isOpen(x.w)));
  }
  function enter(name) { $('#hName').textContent = name; draw(); }
  // Alphabet Song side by side: the page doesn't scroll there, so a TV taller than the room is made narrower until it fits
  function fitTV() {
    const tv = $('#hSecs .tv'), box = $('#hSecs .tvb'); if (!tv || !box) return;
    tv.style.maxWidth = '';
    if (getComputedStyle(box).gridTemplateColumns.split(' ').length < 2) return;   // one column (tablets, phones): the page scrolls as usual
    const H = box.clientHeight, h = tv.offsetHeight; if (h <= H) return;
    const fixed = 56 + tv.querySelector('.tv-cap').offsetHeight + 28;              // antennas, caption, frame — they don't shrink
    tv.style.maxWidth = Math.max(320, tv.offsetWidth * (H - fixed) / (h - fixed)) + 'px';
  }
  function fit({ phone: p, size }) {
    phone = p; if (!root) return;
    size($('#hBrand'), p ? 30 : 40);   // "With Phonics Ready" is long: a smaller lock-up on phones so the header fits
    fitTV();
    if (view === 'week' && MAP && !listOpen && $('#road')) layoutMap();
  }
  return { mount, enter, fit };
})();
