// With Ready — home. 7 weeks from Mon 2027-01-11, seen 주차별 (by week) or 메뉴별 (by menu); chants, Alphabet Songs, Letter Songs
// and G-Learning games only — no worksheets, no parent pages (user 2026-12-22).
//   주차별 = winter (user 2026-12-24: "겨울마을로 일단 기존에 Phonics Ready에 적용") — the picture map from sian/weekmap/map.html with its
//   camera; the gift boxes (decided 2026-12-22) stay as ?wk=box, ?wk=road · ?wk=tiles keep the other looks for comparing.
//   Winter 메뉴별 = the four menus as snowy 3D things on the village (user 2026-12-24). In both, a tap raises the content in a sheet from the
//   bottom (user: "메뉴별 누르면 밑에 팝업이 올라오는 형태", 주차별 the same) instead of a screen of its own. box and road are a MAP first that fills
//   the screen (user 2026-12-22): box = 7 gift boxes standing like houses along a path in Alphabet Land, road = 7 stops the friends
//   hop along. Tapping one opens that week's screen (back: 전체 주차). Compare pages: weeks.html, bg.html.
//   A week's content is ONE sideways-swiped row, not split by menu (user 2026-12-22).
//   메뉴별: Chant and G-Learning = one plain row · Alphabet Song = a TV with channels · Letter Song = A–Z blocks. No week labels.
//   Seen it: the friend on a card stamps its face on it when the player closes; a finished week gets a short cheer.
// Storage (this browser only): wr.view (week|menu), wr.done {url: time}, wr.opened {week: true} (unboxed), wr.cheer {week: true},
//   wr.attend {week: first day the child came in}.
// Test links: ?week=N (be in week N) · ?wk=winter|box|road|tiles · ?view=week|menu · ?demo (Guest + some weeks already watched)
window.WRHome = (() => {
  const { get, put, esc, IC, fsOf, shake, WEEKC } = WR;
  const D = window.WR_DATA, VIEW = 'wr.view', DONE = 'wr.done', OPENED = 'wr.opened', CHEERED = 'wr.cheer', ATTEND = 'wr.attend';
  const CATS = [
    { k: 'chant', name: 'Chant', c: 'var(--k-pink)', ic: IC.chant },
    { k: 'abc', name: 'Alphabet Song', c: 'var(--k-blue)', ic: IC.abc },
    { k: 'letter', name: 'Letter Chant', c: 'var(--k-orange)', ic: IC.letter },   // Chant + Letter Song in one menu (user 2026-12-30)
    { k: 'game', name: 'G‑Learning', c: 'var(--k-green)', ic: IC.game },   // non-breaking hyphen: never "G-" / "Learning"
  ];
  const CAT = Object.fromEntries(CATS.map(c => [c.k, c]));
  // 메뉴별 = three menus in the day's order (song → chant → game, as the curriculum). Letter Chant = the curriculum's Letter Chants
  // (user 2026-12-30: "chant랑 letter song 합칠거야 … 제목은 letter chant", "교안에 letter chant가 다 letter chant로") — the old
  // Chant list (Star Jelly, Word Family …) isn't in the curriculum, so it isn't shown
  const MENUS = ['abc', 'letter', 'game'].map(k => CAT[k]);
  const FRIENDS = ['bobo', 'tata', 'nunu'];
  D.weeks.forEach(w => w.items.forEach((x, i) => { x.w = w.n; x.peek = FRIENDS[(CATS.findIndex(c => c.k === x.cat) + i) % 3]; }));
  const ALL = D.weeks.flatMap(w => w.items);
  // 주차별 = the week's cards in the curriculum's order (w.plan, tools/build_data.mjs — the week opens all at once, no days in the UI):
  // every real card there belongs to that week (its lock); a "soon" card only holds the place until the content comes
  // (user 2026-12-29: "콘텐츠는 추후에 … 자리만 잡아줘", "콘텐츠 순서만 맞춰")
  D.weeks.forEach(w => (w.plan || []).forEach((x, i) => { x.w = w.n; x.peek = FRIENDS[i % 3]; }));
  const planOf = w => (w.plan || []).filter(x => !x.soon);
  const BYURL = new Map([...ALL, ...D.weeks.flatMap(planOf)].map(x => [x.url, x]));
  const q = new URLSearchParams(location.search);
  const WK = ['tiles', 'box', 'road', 'winter'].includes(q.get('wk')) ? q.get('wk') : 'winter';   // 주차별 = the winter village (user 2026-12-24); ?wk=box|road|tiles keep the others
  const MAP = WK !== 'tiles';
  // winter: the lock is a little 3D padlock like the header's icons (Figma AI 143:2, user 2026-12-29: 라인 아이콘이 아니라 아이콘 스타일에 맞게)
  const LOCK = WK === 'winter' ? '<img class="ic3d lk3d" src="assets/img/winter/ic-lock.webp?v=1" alt="" draggable="false">' : WR.IC.lock;
  const STAR = WK === 'winter' ? '<img class="ic3d lk3d" src="assets/img/winter/ic-star.webp?v=1" alt="" draggable="false">' : WR.IC.star;   // a finished week (Figma AI 143:3)   // a map first, then the week's own screen
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // which weeks are open: up to this week (before 1/11 the first week is open as a preview; after the 7th all stay open)
  const since = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(D.start + 'T00:00:00')) / 864e5);
  // DEMO_WEEK: for demos the app behaves as if it were this week (user 2026-12-22: "실제 지금 3주차까지 시연하게 열어줘").
  // Set it to 0 to go back to the real dates. ?week=N still wins.
  const DEMO_WEEK = 3;
  const cur = Math.min(D.weeks.length, Math.max(1, +q.get('week') || DEMO_WEEK || (since < 0 ? 1 : Math.floor(since / 7) + 1)));
  const isOpen = n => n <= cur;
  const done = () => get(DONE, {});
  const seen = x => !!done()[x.url];
  // 메뉴별 lists a menu's items; a G-Learning game comes back in several weeks (curriculum schedule, user 2026-12-29), so there
  // it shows once — the copy for its latest open week, or its first week (locked) before that
  const menuItems = k => k !== 'game' ? ALL.filter(x => x.cat === k)
    : [...new Set(ALL.filter(x => x.cat === 'game').map(x => x.name))].map(n => { const xs = ALL.filter(x => x.cat === 'game' && x.name === n); return xs.filter(x => isOpen(x.w)).pop() || xs[0]; });
  // which boxes were opened: in demo mode only for this visit (user 2026-12-22: "2주차까지 열어놓고 3주차 열게끔" — every reload shows
  // week 3 still tied up, ready to be opened again); otherwise kept in wr.opened
  const openedNow = {};
  const opened = () => DEMO_WEEK ? openedNow : get(OPENED, {});
  const markOpened = n => { if (DEMO_WEEK) openedNow[n] = true; else { const o = get(OPENED, {}); o[n] = true; put(OPENED, o); } };
  const unboxed = n => n < cur || !!opened()[n];
  // ?demo on a fresh browser: the weeks before this one already (mostly) watched, so the stickers show
  if (q.has('demo') && !Object.keys(done()).length) {
    const d = {}; D.weeks.filter(w => w.n < cur).forEach(w => [...w.items, ...planOf(w)].forEach((x, i) => { if (w.n < cur - 1 || i % 3 !== 2) d[x.url] = 1; })); put(DONE, d);
  }
  // the demo weeks (DEMO_WEEK, or ?demo): the child came to every week before this one, so those stamps are already on the card
  // however you come in (user 2026-12-29: "2주차까지 도장 찍혀있고 … 3주차 들어갔다가 나오면 … 3주 출석체크")
  if (DEMO_WEEK || q.has('demo')) { const a = get(ATTEND, {}); D.weeks.filter(w => w.n < cur && !a[w.n]).forEach(w => { a[w.n] = w.from; }); put(ATTEND, a); }

  let root, opts, view = ['week', 'menu'].includes(q.get('view')) ? q.get('view') : get(VIEW, 'week') === 'menu' ? 'menu' : 'week';
  let stampAt = -1;
  let selWeek = cur, selCat = 'letter', tvIdx = 0, stampUrl = null, phone = false, listOpen = false, busy = false;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = s => root.querySelector(s) || document.querySelector(s), $$ = s => [...root.querySelectorAll(s)];

  // ---------------------------------------------------------------- pieces
  // what was watched / played gets a check badge (user 2026-12-22 — it was the friend's face stamped on the card)
  const sticker = () => WK === 'winter'   // the check only — no words (user 2026-12-22); winter: the 3D check, one style with the lock and star (Figma AI 144:2, user 2026-12-29 picked B)
    ? `<span class="seen-b b3d" title="봤어요"><img src="assets/img/winter/ic-check.webp?v=1" alt="" draggable="false"></span>` : `<span class="seen-b" title="봤어요"><i>${IC.check}</i></span>`;
  // i = place in its row: earlier cards sit on top, so the friend leaning out of a card's right edge isn't covered by the next card
  // (user 2026-12-22: the hands were cut)
  // Letter Song cards (user 2026-12-22, 1안): the letter itself as a character (Figma AI 132:2–132:11, cut by letters/cut_letters.py into
  // assets/img/letters/a…z.webp) on the card instead of a video still
  const letterCard = (x, i) => {
    const lock = !isOpen(x.w), l = x.name[1];
    return `<button class="card${lock ? ' lock' : ''}${seen(x) ? ' isdone' : ''}" data-url="${esc(x.url)}" style="z-index:${200 - i}" aria-label="Letter Chant ${x.name} ${esc(x.sub)}${lock ? ' (잠김)' : ''}">
      <div class="face isletter" style="--c:var(--k-purple)">
        <img class="lt-char" src="assets/img/letters/${l}.webp" alt="" draggable="false">
        ${lock ? `<span class="tag">${LOCK}${D.weeks[x.w - 1].open}</span>` : ''}${sticker(x)}
        <div class="ctext"><small>${esc(x.sub)}</small><b>${x.name}</b>
          <div class="meta">${IC.play}<b>Watch</b></div></div></div></button>`;
  };
  // G-Learning cards: each game's own tutor leans on its card (user 2026-12-22) — copied from the game folders into assets/img/tutors
  const TUTOR = { 'Toy Catch': 'tutors/monkey', 'Croco Phonics': 'tutors/croc', 'Eye Catch': 'tutors/monster', 'Magic Block': 'tutors/fox',
    'Phonics Puzzle': 'tutors/bunny', 'Phonics Run': 'chars/tata-jump', 'Phonics Match': 'tutors/fuzz',
    'Picture Reveal': 'tutors/parrot-pr', 'Picture Match': 'tutors/parrot-pm' };   // PIVOT's games: their parrot (the user's asset folders)
  const card = (x, i = 0) => {
    if (x.cat === 'letter') return letterCard(x, i);
    const lock = !isOpen(x.w), cat = CAT[x.cat], tut = x.cat === 'game' && TUTOR[x.name];
    return `<button class="card${lock ? ' lock' : ''}${seen(x) ? ' isdone' : ''}" data-url="${esc(x.url)}" style="z-index:${200 - i}" aria-label="${esc(x.name)}${lock ? ' (잠김)' : ''}">
      <div class="face isphoto" style="--c:${cat.c};--fs:${fsOf(x.name)}"><span class="photo"><img src="assets/thumbs/${x.thumb}" alt="" loading="lazy" draggable="false"></span>
        <img class="peek${tut ? ' tutor' : ''}" src="assets/img/${tut || `chars/${x.peek}-jump`}.webp" alt="" draggable="false">
        ${lock ? `<span class="tag">${LOCK}${D.weeks[x.w - 1].open}</span>` : ''}${sticker(x)}
        <div class="ctext"><small>${esc(x.sub)}</small><b>${esc(x.name)}</b>
          <div class="meta">${x.cat === 'game' ? IC.game + '<b>Play</b>' : IC.play + '<b>Watch</b>'}</div></div></div></button>`;
  };
  // a place held for content still to come: same card, pale, dashed, the kind's icon and "준비 중" — not a button
  const SOON = { abc: [CAT.abc.c, CAT.abc.ic], letter: [CAT.letter.c, CAT.letter.ic], game: [CAT.game.c, CAT.game.ic], review: ['var(--k-teal)', IC.check] };
  const soonCard = (x, i = 0) => { const [c, ic] = SOON[x.cat] || SOON.review;
    return `<div class="card soon" style="z-index:${200 - i}" role="img" aria-label="${esc(x.name)} ${esc(x.sub)} 준비 중">
      <div class="face issoon" style="--c:${c};--fs:${fsOf(x.name)}"><span class="soon-ic">${ic}</span><span class="soon-tag">준비 중</span>
        <div class="ctext"><small>${esc(x.sub)}</small><b>${esc(x.name)}</b></div></div></div>`; };
  const letters = (w, sm) => `<span class="wls${sm ? ' sm' : ''}">${w.letters.map(l => `<i>${l}</i>`).join('')}</span>`;
  const when = w => isOpen(w.n) ? IC.cal + w.label : IC.lock + w.open + ' 오픈';
  const pct = w => Math.round(w.items.filter(seen).length / w.items.length * 100);
  const weekDone = w => (w.plan ? planOf(w) : w.items).every(seen);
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
  const mapHTML = () => WK === 'winter' ? winterHTML() : `<div class="road${WK === 'box' ? ' land' : ''}" id="road"><div class="rd-bg"><svg class="rd-svg" aria-hidden="true"><path class="rd-way"/><path class="rd-dash"/></svg></div>
    ${WK === 'box' ? boxesHTML() : stopsHTML()}
    ${WK === 'road' ? `<div class="rd-fr" aria-hidden="true">${FRIENDS.map((f, k) => `<img class="rd-f" data-k="${k}" src="assets/img/chars/${f}-jump.webp" alt="">`).join('')}</div>` : ''}</div>`;

  // ---------------------------------------------------------------- 주차별 · 겨울 마을 (user 2026-12-24, from sian/weekmap/map.html)
  // One picture (Figma AI, 1536 × 1024) the camera moves over: the 7 weeks are snowy signs on the wooden platforms drawn in it, Tata stands
  // at the week you're on. First visit: the whole map → the signs pop in → the camera eases to this week → Tata drops in. Tap a week: Tata
  // hops sign by sign with the camera following, the camera dives into the sign, then the week's own screen; 전체 주차 pulls back out of it.
  // A locked week: the camera glides over, the sign shakes and says when it opens. Drag (or trackpad-scroll) to look around.
  /* the round wooden platforms under the signs are OFF (user 2026-12-30: "주차 표지판 아래 동그란 나무판을 빼 주세요 … 없는 게 낫습니다"):
     they are painted into map.webp, so map-noplat.webp is that picture with the 7 discs and their shadows inpainted out (local LaMa,
     ~/.cache/agent-scratch/with-ready/noplat/lama.py) and each sign (with Tata beside it) comes down by the disc's thickness onto the
     path (PLAT_DROP, map px). map.webp is kept: WOOD = true brings the platforms back. */
  const WOOD = false, PLAT_DROP = [20, 19, 17, 16, 15, 14, 14];
  const WM = { W: 1536, H: 1024, img: WOOD ? 'assets/img/winter/map.webp?v=8' : 'assets/img/winter/map-noplat.webp?v=3', flag: 'assets/img/winter/flag-map.webp?v=1', sign: n => `assets/img/winter/sign-${n}.webp?v=1`, tag: 'assets/img/winter/new.webp?v=2',
    s: [[16.7, 85.5], [36.5, 78], [48.8, 68], [37, 54.5], [50.8, 46], [61.7, 35.8], [72.6, 28.6]].map(([x, y], i) => [x / 100 * 1536, y / 100 * 1024 + (WOOD ? 0 : PLAT_DROP[i])]),   // where each sign stands
    // the sign: height in map px, its blank face (% of the cut-out). v2 = smooth glossy toy plastic like the letter characters, not wood
    // (Figma AI 149:2 — user 2026-12-30: "나무질감인데 … 이런 질감으로 통일")
    mk: { h: 165, lift: -4, ar: 280 / 453, fx: 50, fy: 38.4, fw: 71.4 },
    nw: { ar: 348 / 274, fx: 49.9, fy: 47.4 },
    // the warm lights in the picture (user 2026-12-24: "집에 불빛이 은은하게"): [x, y, size, lamp?] — windows breathe slowly, lamps flicker
    glow: [[1123, 203, 70], [1265, 203, 76], [450, 372, 50], [375, 430, 46], [262, 549, 70], [304, 624, 56], [216, 647, 56], [147, 647, 56], [1360, 732, 60], [1317, 789, 64], [1447, 806, 54],
      [1049, 212, 74, 1], [1255, 234, 80, 1], [570, 415, 90, 1], [80, 767, 110, 1], [1227, 776, 96, 1]] };                          // the NEW tag (snow on top, icicles under): its blank face
  const WHX = Math.max(92, WM.mk.h * WM.mk.ar / 2 + 46), WHY = 8;   // Tata stands on the platform, right of the sign
  let wAt = cur - 1, wCam = { s: 1, x: 0, y: 0 }, wView = 'focus', wSeen = false, wDrag = null, wDragged = false;
  let sheet = null;   // the open sheet: { kind: 'week', n } or { kind: 'menu', k }
  const wGeo = now => { const M = WM.mk, h = M.h * (now ? 1.22 : 1), w = h * M.ar, r = M.fw / 100 * w / 2, top = M.lift + h, cy = top - M.fy / 100 * h;
    return { h, w, r, top, cy, fs: Math.round(r * 1.05), bx: M.fx / 100 * w + r * .96 - 17, by: M.fy / 100 * h - r * .9 - 17 }; };   // badge on the rim, clear of WEEK
  const STAR4 = '<svg viewBox="0 0 24 24"><path d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z"/></svg>';
  function winterHTML() {
    const stops = D.weeks.map((w, i) => {
      const open = isOpen(w.n), now = w.n === cur, o = wGeo(now), M = WM.mk, [px, py] = WM.s[i];
      const badge = !open ? LOCK : weekDone(w) ? STAR : '';
      // NEW: this week's tag until it has been opened; its tail touches the sign's upper-left rim
      const bw = 88, bh = bw / WM.nw.ar, tx = -o.w * .27, ty = -o.top + o.h * .2;   // smaller (user 2026-12-24), its tail right on the rim
      const tag = now && !opened()[w.n] ? `<span class="ws-new" aria-label="NEW" style="left:${tx - bw * .88}px;top:${ty - bh * .96}px;width:${bw}px;height:${bh}px">
          <img src="${WM.tag}" alt="" draggable="false"><b style="left:${WM.nw.fx}%;top:${WM.nw.fy}%">NEW</b></span>` : '';
      return `<div class="ws${open ? '' : ' lock'}${now ? ' now' : ''}" data-i="${i}" data-top="${o.top}" style="left:${px}px;top:${py}px;--c:${WEEKC[i]};--bd:${(i * -.37).toFixed(2)}s;--sd:${i * 90}ms">
        <i class="ws-sh"></i>
        ${now ? `<i class="ws-glow" style="top:${-o.cy}px;width:${o.r * 2 + 30}px;height:${o.r * 2 + 30}px"></i>${tag}
          <i class="ws-sp" style="left:${-o.r - 34}px;top:${-o.cy - 20}px;--d:.1s">${STAR4}</i><i class="ws-sp" style="left:${o.r + 14}px;top:${-o.cy - o.r}px;--d:.7s">${STAR4}</i>` : ''}
        <button class="ws-obj" data-w="${w.n}" aria-label="Week ${w.n} ${open ? w.letters.map(l => l[0]).join(' ') : w.open + ' (잠김)'}" style="left:${-o.w / 2}px;bottom:${M.lift}px;width:${o.w}px;height:${o.h}px">
          <img src="${WM.sign(w.n)}" alt="" draggable="false">
          <i class="ws-wk" style="left:${M.fx}%;top:calc(${M.fy}% - ${(o.r * .5).toFixed(1)}px);font-size:${(o.r * .27).toFixed(1)}px">WEEK</i>
          <b style="left:${M.fx}%;top:calc(${M.fy}% + ${(o.r * .14).toFixed(1)}px);font-size:${o.fs}px">${w.n}</b>
          ${badge ? `<span class="ws-badge ${open ? 'done' : 'lock'}${WK === 'winter' ? ' b3d' : ''}" style="left:${o.bx}px;top:${o.by}px">${badge}</span>` : ''}</button></div>`;   // no name chip under the sign (user 2026-12-24): a small WEEK over the number
    }).join('');
    const [hx, hy] = WM.s[wAt];
    return `<div class="wmap" id="wmap"><div class="w-par" id="wPar"><div class="w-world off pre" id="wWorld"><img class="w-img" src="${WM.img}" alt="" draggable="false"><img class="w-flag" src="${WM.flag}" alt="" draggable="false">
        ${WM.glow.map(([x, y, sz, lamp], i) => `<i class="wglow${lamp ? ' lamp' : ''}" style="left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;--d:${(i * -1.1).toFixed(1)}s"></i>`).join('')}
        ${stops}
        <div class="w-hero hide" id="wHero" style="left:${hx + WHX}px;top:${hy + WHY}px"><div class="hb"><img src="assets/img/chars/tata-jump.webp" alt="" draggable="false"></div></div></div></div>
      <i class="snowfall" aria-hidden="true"></i></div>`;   // no map button: the wheel zooms (user 2026-12-24)
  }
  // camera = the world's transform (translate + scale over the picture); it never shows past the picture's edge (8px kept for the lean)
  const wEl = () => $('#wmap'), wWorld = () => $('#wWorld');
  const wBase = () => { const e = wEl(); return Math.max(e.clientWidth / WM.W, e.clientHeight / WM.H) * 1.03; };   // cover, + room for the lean
  // how close the camera comes: this week's sign ≈ a quarter of the screen's height (desktop 1.38×), never past a third of a phone's width
  const wZ = () => { const e = wEl(), b = wBase(); return Math.max(1, Math.min(1.38, Math.min(.26 * e.clientHeight, .3 * e.clientWidth) / (WM.mk.h * b))); };
  // hide = how much of the bottom a sheet covers: the picture only has to reach the sheet's top there
  function wClamp(c, m = 8, hide = 0) {
    const e = wEl(), fit = (v, min) => min + 2 * m > 0 ? min / 2 : Math.min(-m, Math.max(min + m, v));
    return { s: c.s, x: fit(c.x, e.clientWidth - WM.W * c.s), y: fit(c.y, e.clientHeight - hide - WM.H * c.s) };
  }
  const wShot = (px, py, z, fx = .5, fy = .58, hide = 0) => { const e = wEl(), s = wBase() * z; return wClamp({ s, x: e.clientWidth * fx - px * s, y: e.clientHeight * fy - py * s }, 8, hide); };
  const wOver = () => { const e = wEl(), s = wBase(); return { s, x: (e.clientWidth - WM.W * s) / 2, y: (e.clientHeight - WM.H * s) / 2 }; };
  function wMove(c, t = 1200, ease) {
    wCam = c; const w = wWorld(); if (!w) return;
    w.style.setProperty('--camT', (RM.matches ? 10 : t) + 'ms'); w.style.setProperty('--camE', ease || 'cubic-bezier(.65, .05, .25, 1)');
    w.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.s})`;
  }
  const wFocus = (i, t, ease) => wMove(wShot(WM.s[i][0], WM.s[i][1] - 40, wZ()), t, ease);
  // diving in: the sign (and its name chip) fills the strip of map left between the header and the sheet — closer, but never bigger than the strip
  const wDive = i => { const e = wEl(), sh = $('#hSecs').offsetHeight || e.clientHeight * .62, hdr = $('.htop').offsetHeight, strip = e.clientHeight - sh - hdr;
    const z = Math.max(1, Math.min(wZ() * 1.25, strip * .62 / (WM.mk.h * wBase())));   // ≥ 1: the picture always spans the full width (user 2026-12-24: below 1 it was narrower than the sheet)
    return wShot(WM.s[i][0], WM.s[i][1] - 45, z, .5, Math.max(.16, (hdr + strip / 2) / e.clientHeight), Math.max(0, sh - 40)); };
  async function wStart() {
    const world = wWorld(), hero = $('#wHero'), img = world.querySelector('.w-img'), map = wEl();
    wBindPan(map);
    hero.querySelector('img').onclick = () => { if (!busy && !wDragged) WR.move(hero.querySelector('.hb'), 'jump'); };   // tap Tata: a happy jump
    WR.blink(hero.querySelector('img'));
    busy = true;
    await new Promise(r => img.complete ? r() : (img.onload = img.onerror = r));
    if (!wSeen) {   // the first time: establishing shot → the signs pop in → ease in to this week → Tata drops in
      const o = wOver(); wMove({ s: o.s * 1.12, x: o.x - map.clientWidth * .06, y: o.y - map.clientHeight * .05 }, 10);
      await sleep(60); world.classList.remove('off'); wMove(o, 1500, 'cubic-bezier(.2, .8, .2, 1)'); await sleep(RM.matches ? 0 : 700);
      world.classList.remove('pre'); await sleep(RM.matches ? 0 : 1100);
      wFocus(wAt, 1500); await sleep(RM.matches ? 0 : 1100);
      hero.classList.remove('hide');
      if (!RM.matches) await hero.querySelector('.hb').animate([{ transform: 'translateY(-260px) scale(.9, 1.1)', opacity: 0 }, { transform: 'translateY(0) scale(1.12, .86)', opacity: 1, offset: .62 },
        { transform: 'translateY(-26px) scale(.97, 1.04)', offset: .8 }, { transform: 'translateY(0) scale(1, 1)' }], { duration: 900, easing: 'cubic-bezier(.4, 0, .6, 1)' }).finished;
      wSeen = true;
    } else {        // back from a week's screen: the camera pulls out of the sign it dove into
      wMove(wDive(wAt), 10); world.classList.remove('pre'); hero.classList.remove('hide'); await sleep(60);
      world.classList.remove('off'); wFocus(wAt, 1100, 'cubic-bezier(.3, .7, .2, 1)'); await sleep(RM.matches ? 0 : 700);
    }
    wView = 'focus'; busy = false;
  }
  async function wHop(j) {   // Tata hops sign by sign (squash and stretch, an arc each), the camera follows
    const h = $('#wHero'), hb = h.querySelector('.hb');
    while (wAt !== j) {
      const n = wAt + Math.sign(j - wAt), dx = WM.s[n][0] - WM.s[wAt][0], dy = WM.s[n][1] - WM.s[wAt][1];
      h.classList.toggle('flip', dx < 0);
      wFocus(n, 560, 'cubic-bezier(.45, 0, .35, 1)');
      if (!RM.matches) await hb.animate([{ transform: 'translate(0, 0) scale(1.08, .9)' }, { transform: `translate(${dx * .5}px, ${dy * .5 - 110}px) scale(.94, 1.08)`, offset: .45 },
        { transform: `translate(${dx}px, ${dy}px) scale(1.12, .86)`, offset: .85 }, { transform: `translate(${dx}px, ${dy}px) scale(1, 1)` }], { duration: 560, easing: 'cubic-bezier(.35, 0, .45, 1)' }).finished;
      wAt = n; h.style.left = WM.s[n][0] + WHX + 'px'; h.style.top = WM.s[n][1] + WHY + 'px';
    }
    h.classList.remove('flip');
  }
  async function wTap(n, b) {
    if (busy) return;
    const i = n - 1, el = b.closest('.ws');
    if (!isOpen(n)) {   // glide over, then it shakes and says when it opens
      busy = true; wView = 'focus'; wFocus(i, 800, 'cubic-bezier(.45, 0, .25, 1)'); await sleep(RM.matches ? 0 : 650); busy = false;
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      el.querySelector('.ws-toast')?.remove();
      el.insertAdjacentHTML('beforeend', `<span class="ws-toast" style="top:${-el.dataset.top - 54}px">${LOCK}${D.weeks[i].open}에 열려요</span>`);
      return;
    }
    busy = true; wView = 'focus';
    if (sheet) { closeSheet(); await sleep(RM.matches ? 0 : 380); }
    await wHop(i);
    if (!unboxed(n)) {   // opened: this week's NEW tag pops away
      markOpened(n); const t = $('#wmap .ws-new'); if (t && n === cur) t.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .3 }], { duration: 320, easing: 'ease-in', fill: 'forwards' });
    }
    wEl().classList.add('diving');    // the camera dives toward the sign while the week's sheet rises
    selWeek = n; sheet = { kind: 'week', n, day: 1 };   // a week opens on Day 1
    wMove(wDive(i), 950, 'cubic-bezier(.7, 0, .2, 1)'); await sleep(RM.matches ? 0 : 360);
    draw(); rise(); busy = false;
  }
  // ---------------------------------------------------------------- the sheet (winter): a week's or a menu's content rising from the bottom
  // Day 1–5 tabs in the middle of a week's header (user 2026-12-30: "가운데 day1~day5까지 탭 버튼 추가 … 주차 처음 들어오면 day1만
  // 보이게"): the rail shows one day's cards (w.plan[].day, tools/build_data.mjs); a week always opens on Day 1
  const daysOf = w => [...new Set((w.plan || []).map(x => x.day).filter(Boolean))];
  const dayTabs = (w, d) => { const ds = daysOf(w); return ds.length < 2 ? '' : `<div class="sh-days" role="tablist" aria-label="Day">${ds.map(n =>
    `<button role="tab" data-day="${n}" aria-selected="${n === d}"${n === d ? ' class="on"' : ''}>Day ${n}</button>`).join('')}</div>`; };
  const dayRail = (w, d) => (w.plan || w.items).filter(x => !daysOf(w).length || x.day === d).map((x, i) => x.soon ? soonCard(x, i) : card(x, i)).join('');
  function setDay(d) {
    if (!sheet || sheet.kind !== 'week' || sheet.day === d) return;
    sheet.day = d;
    const w = D.weeks[sheet.n - 1], r = $('#hRail');
    $$('.sh-days button').forEach(b => { const on = +b.dataset.day === d; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    r.innerHTML = dayRail(w, d); r.scrollLeft = 0;
    railNav(); bind(); rise();
  }
  function sheetHTML() {
    const s = sheet;
    const head = (c, t, sub, k, rail, lts = '', mid = '') => `<div class="sh-top" style="--c:${c}"><div class="sh-tt"><h2>${t}</h2><span class="sh-sub">${sub}</span></div>${lts}${mid}
        ${RNAV}<button class="sh-x" id="shX" aria-label="닫기" title="닫기">${IC.close}</button></div>
      <div class="rail" id="hRail" data-k="${k}">${rail}</div>`;
    if (s.kind === 'week') {   // the week's letters as the cute letter characters next to the title (as in the mockup), the dates under it
      const w = D.weeks[s.n - 1], lts = `<span class="sh-lts" aria-label="${w.letters.map(l => l[0]).join(' ')}">${w.letters.map(l => `<img src="assets/img/letters/${l[0].toLowerCase()}.webp" alt="" draggable="false">`).join('')}</span>`;
      return head(WEEKC[w.n - 1], `Week ${w.n}`, w.label, 'w' + w.n, dayRail(w, s.day), lts, dayTabs(w, s.day));
    }
    const c = CAT[s.k], items = menuItems(s.k);
    return head(c.c, c.name, `${items.length}개`, s.k, items.map(card).join(''));
  }
  const sheetKey = () => sheet ? (sheet.kind === 'week' ? 'w' + sheet.n : sheet.k) : '';
  function closeSheet() {
    if (!sheet) return; const was = sheet; sheet = null;
    const sec = $('#hSecs'); sec.classList.remove('up'); sec.setAttribute('aria-hidden', 'true');
    if (was.kind === 'week' && $('#wmap')) { wEl().classList.remove('diving'); wFocus(wAt, 1000, 'cubic-bezier(.3, .7, .2, 1)'); }
    const ms = $('#mscene'); if (ms) { ms.classList.remove('open'); ms.querySelectorAll('.mo.on').forEach(b => b.classList.remove('on')); }
  }
  // ---------------------------------------------------------------- 메뉴별 (winter): the four menus as snowy 3D things on the village
  // (Figma AI 137:2, cut out): a microphone (Chant), a music box (Alphabet Song), toy blocks reading A B C (Letter Song), a game pad
  // (G-Learning). Tap one: it hops, the row slides up above the sheet (it stays a row of tabs) and the menu's content rises.
  // Letter Chant = the microphone with the letter blocks at its foot (Figma AI 146:2, user 2026-12-30: "마이크랑 블럭이랑 잘 어울리게")
  const MO = { abc: { h: .92, ar: 298 / 420 }, letter: { h: 1, ar: 318 / 420 }, game: { h: .66, ar: 462 / 317 } };   // game: a lavender pad with a cream face and snowflakes, no icicles (Figma AI 148:2 — user 2026-12-30)
  const ABC = [['A', 71.3, 71.7, 'var(--k-purple)'], ['B', 59.6, 90, 'var(--k-orange)'], ['C', 84.5, 90.3, 'var(--k-teal)']];   // the block faces (% of the cut-out)
  function menuSceneHTML() {
    return `<div class="mscene" id="mscene"><div class="ms-bg"></div><i class="snowfall" aria-hidden="true"></i>
      <div class="ms-row">${MENUS.map((c, i) => { const o = MO[c.k];
        return `<button class="mo" data-mo="${c.k}" style="--c:${c.c};--h:${o.h};--ar:${o.ar};--bd:${(i * -.45).toFixed(2)}s;--sd:${i * 90}ms" aria-label="${c.name}">
          <span class="mo-art"><img src="assets/img/winter/menu-${c.k}.webp?v=${c.k === 'abc' ? 4 : c.k === 'letter' ? 3 : 3}" alt="" draggable="false">${c.k === 'letter' ? ABC.map(([l, x, y, col]) => `<b style="left:${x}%;top:${y}%;--lc:${col}">${l}</b>`).join('') : ''}</span>
          <span class="mo-nm"><b>${c.name}</b></span></button>`; }).join('')}
        <img class="mf bobo" src="assets/img/chars/bobo-point.webp" alt="" draggable="false"><img class="mf nunu" src="assets/img/chars/nunu-book.webp" alt="" draggable="false"></div></div>`;   // Bobo and Nunu on the snow at the row's ends (user 2026-12-24)   // the name only — no count (user 2026-12-24)
  }
  async function mStart() {
    const ms = $('#mscene'); WR.coverFlag(ms.querySelector('.ms-bg'), .4); await sleep(30); ms.classList.add('in');
    ms.querySelectorAll('.mf').forEach(f => { f.onclick = () => WR.move(f, 'jump'); WR.blink(f); });
    ms.querySelectorAll('.mo').forEach(b => b.onclick = () => mTap(b.dataset.mo, b));
  }
  async function mTap(k, b) {
    if (busy) return;
    if (sheet && sheet.kind === 'menu' && sheet.k === k) { closeSheet(); return; }   // the open one again: put it away
    b.querySelector('.mo-art').animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(1.1, .88)', offset: .2 }, { transform: 'translateY(-26px) scale(.94, 1.08)', offset: .55 },
      { transform: 'translateY(2px) scale(1.05, .95)', offset: .82 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3, 0, .4, 1)' });
    $$('#mscene .mf').forEach((f, i) => f.animate([{ transform: 'none' }, { transform: 'translateY(3px) scale(1.06, .92)', offset: .18 }, { transform: 'translateY(-34px) scale(.96, 1.05)', offset: .5 },
      { transform: 'translateY(2px) scale(1.04, .96)', offset: .8 }, { transform: 'none' }], { duration: 600, delay: i * 90, easing: 'cubic-bezier(.3, 0, .4, 1)' }));   // the friends hop along
    selCat = k; sheet = { kind: 'menu', k };
    draw(); rise();
  }
  // look around: drag the map (mouse or finger) or scroll it (trackpad / wheel); past the edge it follows at a third and springs back
  // two fingers (tablets, phones): pinch to zoom around the fingers' midpoint, moving the fingers pans (user 2026-12-24)
  const wPts = new Map(); let wPinch = null;
  function wPinchStart() {
    const [a, b] = [...wPts.values()], m = new DOMMatrixReadOnly(getComputedStyle(wWorld()).transform), r = wEl().getBoundingClientRect();
    wDrag = null; wDragged = true; wEl().classList.remove('dragging');
    wPinch = { d0: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m0: [(a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top], c0: { s: m.a, x: m.e, y: m.f } };
  }
  function wPinchMove() {
    const [a, b] = [...wPts.values()], r = wEl().getBoundingClientRect(), P = wPinch;
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]), mid = [(a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top];
    const s = Math.min(wBase() * 2.4, Math.max(wBase(), P.c0.s * d / P.d0)), f = s / P.c0.s;
    wMove(wClamp({ s, x: mid[0] - (P.m0[0] - P.c0.x) * f, y: mid[1] - (P.m0[1] - P.c0.y) * f }), 0);
  }
  function wBindPan(map) {
    map.addEventListener('pointerdown', e => {
      wDragged = false;
      wPts.set(e.pointerId, [e.clientX, e.clientY]);
      if (wPts.size === 2 && !busy && !sheet) { wPinchStart(); return; }
      if (busy || e.button > 0 || wPts.size > 1) return;
      wDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, on: false, hist: [] };
    });
    map.addEventListener('pointermove', e => {   // a little depth: the map leans away from the pointer
      if (RM.matches || wDrag?.on) return; const r = map.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
      $('#wPar').style.transform = `translate(${-dx * 14}px, ${-dy * 10}px)`;
    });
    map.addEventListener('click', e => { if (wDragged) { e.stopPropagation(); e.preventDefault(); wDragged = false; } }, true);   // a drag that starts on a sign doesn't open it
    // the wheel zooms (user 2026-12-24: instead of the map button): up = closer, down = further, around the pointer, from the whole
    // picture (cover) to 2.4× it; a trackpad pinch (ctrlKey) zooms too, a sideways swipe pans
    map.addEventListener('wheel', e => {
      e.preventDefault();
      if (busy || sheet) return;
      const u = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? map.clientHeight : 1, r = map.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      const dy = e.deltaY * u, dx = e.deltaX * u; let c = { ...wCam };
      if (dy) {
        const min = wBase(), max = wBase() * 2.4, s = Math.min(max, Math.max(min, c.s * Math.exp(-dy * (e.ctrlKey ? .01 : .0022)))), f = s / c.s;
        c = { s, x: mx - (mx - c.x) * f, y: my - (my - c.y) * f };   // the spot under the pointer stays put
      }
      if (dx && !e.ctrlKey) c.x -= dx;
      wMove(wClamp(c), 170, 'cubic-bezier(.2, .7, .3, 1)');
      wView = 'free';
    }, { passive: false });
  }
  addEventListener('pointermove', e => {
    if (wPts.has(e.pointerId)) wPts.set(e.pointerId, [e.clientX, e.clientY]);
    if (wPinch) { if (wPts.size >= 2 && $('#wmap')) wPinchMove(); return; }
    if (!wDrag || e.pointerId !== wDrag.id || !$('#wmap')) return;
    const dx = e.clientX - wDrag.sx, dy = e.clientY - wDrag.sy;
    if (!wDrag.on) {
      if (Math.hypot(dx, dy) < 6) return;   // under 6px it is still a tap on a sign
      const m = new DOMMatrixReadOnly(getComputedStyle(wWorld()).transform);   // take the camera where it is now, even mid-glide
      Object.assign(wDrag, { on: true, s: m.a, cx: m.e - dx, cy: m.f - dy }); wDragged = true;
      wEl().classList.add('dragging'); wEl().setPointerCapture?.(e.pointerId);
    }
    const raw = { s: wDrag.s, x: wDrag.cx + dx, y: wDrag.cy + dy }, c = wClamp(raw);
    wMove({ s: c.s, x: c.x + (raw.x - c.x) * .32, y: c.y + (raw.y - c.y) * .32 }, 0);
    wDrag.hist.push([e.timeStamp, e.clientX, e.clientY]); while (wDrag.hist.length > 2 && e.timeStamp - wDrag.hist[0][0] > 90) wDrag.hist.shift();
  });
  const wEnd = e => {
    wPts.delete(e.pointerId);
    if (wPinch) { if (wPts.size < 2) { wPinch = null; wView = 'free'; } return; }
    if (!wDrag || e.pointerId !== wDrag.id) return;
    const d = wDrag; wDrag = null; $('#wmap')?.classList.remove('dragging');
    if (!d.on || !$('#wmap')) return;
    // let go: it keeps sliding with the flick's speed and eases to a stop inside the picture
    const h = d.hist, a = h[0], b = h[h.length - 1], dt = Math.max(16, (b?.[0] ?? 0) - (a?.[0] ?? 0)), fresh = b && e.timeStamp - b[0] < 80;
    const vx = fresh ? (b[1] - a[1]) / dt : 0, vy = fresh ? (b[2] - a[2]) / dt : 0, cap = v => Math.max(-700, Math.min(700, v * 240));
    wMove(wClamp({ s: wCam.s, x: wCam.x + cap(vx), y: wCam.y + cap(vy) }), 700, 'cubic-bezier(.16, .84, .3, 1)');
    wView = 'free';
  };
  addEventListener('pointerup', wEnd); addEventListener('pointercancel', wEnd);
  function wFit() {   // a new screen size: keep looking at the same thing
    if (!$('#wmap') || busy) return;
    if (sheet?.kind === 'week') { wMove(wDive(wAt), 10); return; }
    if (wView === 'all') wMove(wOver(), 10); else if (wView === 'free') wMove(wClamp(wCam), 10); else wFocus(wAt, 10);
  }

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
  // fits = the cards' own span fits between the rail's paddings (scrollWidth also counts the ::after end spacer, so a row with room
  // to spare at 1280 px still read as overflowing and sat left: 32 / 52 px — ego check 2026-12-30)
  const fitRail = () => { const r = $('#hRail'); if (!r) return; r.classList.remove('fits'); const k = r.children; if (!/^w/.test(r.dataset.k || '') || !k.length) return;
    const cs = getComputedStyle(r), span = k[k.length - 1].getBoundingClientRect().right - k[0].getBoundingClientRect().left;
    r.classList.toggle('fits', span <= r.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + 2); };
  addEventListener('resize', fitRail);
  // the white pill under WEEKLY / PLAY ZONE takes the chosen tab's own place and width (user 2026-12-30: "weekly 박스가 커" —
  // a half-width pill spilled 19 px into PLAY ZONE and sat on its icon); measured again whenever a tab changes size (the font
  // coming in, a media query) — mount() hangs a ResizeObserver on both tabs
  const fitSeg = () => { const s = root && $('.seg'), b = s && s.querySelector('.on'); if (!b || !b.offsetWidth) return;
    s.style.setProperty('--sx', b.offsetLeft + 'px'); s.style.setProperty('--sw', b.offsetWidth + 'px'); s.classList.add('fit'); };
  function railNav() {
    const r = $('#hRail'); if (!r) return;
    // a week's day that fits = cards in the middle (css .rail.fits): its end spacer (::after) would leave the right side a gap wider
    fitRail();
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
    return `<div class="rail" id="hRail" data-k="${selCat}">${menuItems(selCat).map(card).join('')}</div>` + RNAV;
  }

  // ---------------------------------------------------------------- draw
  function draw({ fly } = {}) {
    $$('.seg [data-view]').forEach(b => { const on = b.dataset.view === view; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); fitSeg();
    const pick = $('#hPick'), secs = $('#hSecs');
    root.classList.toggle('winter', WK === 'winter');   // the winter village look on every home screen (user 2026-12-24)
    const r0 = $('#hRail'), keep = r0 && r0.dataset.k === (WK === 'winter' ? sheetKey() : view === 'week' ? 'w' + selWeek : selCat) ? r0.scrollLeft : 0;   // same row redrawn (player closed): stay where you were
    const c0 = $('#hSecs .chs'), chKeep = c0 ? c0.scrollTop : 0;   // the channel list keeps its place when a channel is tuned
    if (WK === 'winter') {   // the scene (the map, or the menus on the village) stays put; only the sheet over it is redrawn
      root.classList.add('mapmode');
      const scene = view === 'week' ? 'map' : 'menu';
      if (pick.dataset.scene !== scene) {
        pick.dataset.scene = scene; pick.className = 'pick week wk-winter map';
        pick.innerHTML = scene === 'map' ? winterHTML() : menuSceneHTML();
        scene === 'map' ? wStart() : mStart();
      }
      secs.className = 'secs wsheet' + (sheet ? ' up' : ''); secs.setAttribute('aria-hidden', sheet ? 'false' : 'true');
      if (sheet) secs.innerHTML = sheetHTML();   // closed: the old content slides down with it
      const ms = $('#mscene'); if (ms) { ms.classList.toggle('open', !!sheet); ms.querySelectorAll('.mo').forEach(b => b.classList.toggle('on', sheet?.k === b.dataset.mo)); }
    } else if (view === 'week') {
      const map = MAP && !listOpen; root.classList.toggle('mapmode', map);
      pick.className = 'pick week wk-' + WK + (MAP ? (map ? ' map' : ' list') : '');
      pick.innerHTML = map ? mapHTML() : MAP ? '' : tilesHTML();
      secs.className = MAP ? 'secs wl' : 'secs wt';   // wl = a map look's week screen (bigger cards: no tiles above), wt = under the week tiles
      secs.innerHTML = map ? '' : weekSecsHTML();
      if (map) WK === 'winter' ? wStart() : layoutMap();
    } else {
      root.classList.remove('mapmode'); delete pick.dataset.scene;
      pick.className = 'pick menu';
      pick.innerHTML = MENUS.map(c => `<button class="ct${c.k === selCat ? ' sel' : ''}" data-cat="${c.k}"><i>${c.ic}</i><b>${c.name}</b></button>`).join('');   // icon + its name under it (names back, user 2026-12-22)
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
    const shx = $('#shX'); if (shx) shx.onclick = closeSheet;
    $$('.sh-days button').forEach(b => b.onclick = () => setDay(+b.dataset.day));
    const all = $('#wnAll'); if (all) {
      all.onclick = toMap;
      $('#wnPrev').onclick = () => goWeek(selWeek - 1);
      $('#wnNext').onclick = e => { const b = e.currentTarget; if (b.classList.contains('lock')) shake(b); else goWeek(selWeek + 1); };
    }
    $$('#hSecs .card, #hSecs .lb, #hSecs .tv-play').forEach(b => b.onclick = () => {
      if (b.classList.contains('lock')) { shake(b); return; }
      const x = BYURL.get(b.dataset.url); if (x) { stampAt = b.parentNode ? [...b.parentNode.children].indexOf(b) : -1; play(x); }   // the card pressed (a week repeats some)
    });
    $$('#hSecs .ch').forEach(b => b.onclick = () => {   // a channel: first tap tunes the TV, a tap on the tuned channel plays it
      if (b.classList.contains('lock')) { shake(b); return; }
      const i = +b.dataset.i; if (i === tvIdx) { play(ALL.find(x => x.url === b.dataset.url)); return; }
      tvIdx = i; draw(); const s = $('#tvScr'); s.classList.add('tune'); setTimeout(() => s.classList.remove('tune'), 420);
    });
  }
  function pickWeek(n, b) {
    if (busy) return;
    if (WK === 'winter') { wTap(n, b); return; }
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
  function toMap() { if (WK === 'winter') wAt = selWeek - 1; listOpen = false; draw(); $('#hBody').scrollTo({ top: 0 }); }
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
    // G-Learning: the game fills the whole screen, no black bar with the name and ✕ (user 2026-12-28) — the game's own exit closes it (see hookExit)
    $('#player').classList.toggle('bare', x.cat === 'game' && !x.bar);   // bar: a page with no exit of its own (Picture Reveal / Match) keeps the ✕
  }
  // every game's exit on its title calls history.back() (or window.close()) to leave for the page that opened it.
  // The games live on the same site as this app, so inside the player that call closes the player instead.
  function hookExit() {
    if ($('#player').hidden) return;
    try { const w = $('#plF').contentWindow; if (w.location.href === 'about:blank') return; w.history.back = w.close = () => closePlayer(); } catch (e) { /* another site: Esc still closes */ }
  }
  function closePlayer() { $('#player').hidden = true; $('#plF').src = 'about:blank'; draw(); }
  function stamp(url) {
    const pick = $('#hRail') && $('#hRail').children[stampAt], el = pick && pick.dataset.url === url ? pick : $(`#hSecs [data-url="${CSS.escape(url)}"]:not(.tv-play)`); if (!el) return;
    const st = el.querySelector('.seen-b'); if (!st) return;
    el.classList.add('stamping'); st.classList.add('stamp');
    setTimeout(() => { el.classList.remove('stamping'); st.classList.remove('stamp'); }, 900);
    setTimeout(() => confetti(st, 8), 260);
    const x = BYURL.get(url), w = D.weeks[(sheet && sheet.kind === 'week' ? sheet.n : x.w) - 1], c = get(CHEERED, {});
    const box = $(`#hPick [data-w="${w.n}"]`); if (box) { box.classList.add('got'); setTimeout(() => box.classList.remove('got'), 700); }
    if (weekDone(w) && !c[w.n]) { c[w.n] = true; put(CHEERED, c); setTimeout(() => cheer(w), 900); }
  }
  function cheer(w) {   // a finished week: the three friends jump up once (no words of praise — With Family rule: praise rarely)
    const el = $('#cheer');
    el.innerHTML = `<div class="ch-in"><div class="ch-fr">${FRIENDS.map((f, i) => `<img src="assets/img/chars/${f}-jump.webp" alt="" style="--i:${i}">`).join('')}</div>
      <b>Week ${w.n}</b><span class="ch-stars">${STAR}${STAR}${STAR}</span></div>`;
    el.hidden = false; confetti(el.querySelector('.ch-in'), 26);
    const bye = () => { el.hidden = true; el.onclick = null; };
    el.onclick = bye; setTimeout(bye, 2800);
  }

  // ---------------------------------------------------------------- weekly attendance, shown on the way out (user 2026-12-29:
  // "주별 출석 체크 팝업을 … 플랫폼 나갈때 … 다음주에도 또 와서 할수 있게"). A week counts once the child came into the app that week
  // (wr.attend {week: first day}). The popup stamps this week, shows the seven weeks and when the next one opens; no praise words.
  const attended = () => get(ATTEND, {});
  function markAttend() { const a = attended(); if (!a[cur]) { a[cur] = new Date().toISOString().slice(0, 10); put(ATTEND, a); } }
  // ---- the stamps (Pinterest "출석 도장" refs, user 2026-12-29): an ink seal per week — double ring, three stars, the number, a
  // "출석" ribbon across — in the week's colour with a little ink grain, each at its own tilt; a week still to come is an empty
  // stamp-edged (scalloped, dashed) spot. The tool is a 3D wooden stamp (Figma AI 141:2) whose rubber takes the week's colour.
  const TILT = [-12, 8, -5, 11, -9, 5, -14];
  const star = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; return `${(x + q * Math.cos(a)).toFixed(2)} ${(y + q * Math.sin(a)).toFixed(2)}`; }).join(' L') + 'Z';
  const SCALLOP = 'M' + Array.from({ length: 97 }, (_, k) => { const a = k / 96 * Math.PI * 2, q = 45 + 2.6 * Math.cos(a * 16); return `${(50 + q * Math.cos(a)).toFixed(2)} ${(50 + q * Math.sin(a)).toFixed(2)}`; }).join(' L') + 'Z';
  // a seal = ink in the week's colour with the paper showing through where it is carved (inner ring, stars, number, the ribbon's
  // edge and "출석") — an SVG mask, so it reads at 40 px on a phone too
  const seal = n => `<svg class="at-seal" viewBox="0 0 100 100" aria-hidden="true"><defs><mask id="atm${n}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
        <rect x="-10" y="-10" width="120" height="120" fill="#fff"/>
        <circle cx="50" cy="50" r="38.5" fill="none" stroke="#000" stroke-width="2.4"/>
        <path fill="#000" d="${star(37, 23, 3.8)} ${star(50, 20, 4.6)} ${star(63, 23, 3.8)}"/>
        <text x="50" y="52.5" text-anchor="middle" class="at-sn" fill="#000">${n}</text>
        <path d="M-1 57 H101 L95 67.5 L101 78 H-1 L5 67.5 Z" fill="none" stroke="#000" stroke-width="2.6"/>
        <text x="50" y="72.6" text-anchor="middle" class="at-sr" fill="#000">출석</text></mask></defs>
      <g filter="url(#atGrain)"><g mask="url(#atm${n})" fill="currentColor"><path d="${SCALLOP}"/><path d="M-1 57 H101 L95 67.5 L101 78 H-1 L5 67.5 Z"/></g></g></svg>`;
  const spot = n => `<svg class="at-spot" viewBox="0 0 100 100" aria-hidden="true"><path d="${SCALLOP}"/><text x="50" y="61" text-anchor="middle">${n}</text></svg>`;
  const GRAIN = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="atGrain" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -14 0 0 0 10.2" result="m"/>
      <feComposite in="SourceGraphic" in2="m" operator="in" result="g"/>
      <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="1" seed="9" result="w"/>
      <feDisplacementMap in="g" in2="w" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
  // the title ribbon (game-UI style): a gently arched band, its tails tucked behind and folded under, all in the week's colour
  const RIBBON = `<svg viewBox="0 0 320 76" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="atRibG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style="stop-color:color-mix(in srgb, var(--c), #fff 12%)"/><stop offset="1" style="stop-color:color-mix(in srgb, var(--c), #000 8%)"/></linearGradient></defs>
      <path class="rb-tail" d="M0 24 H46 V72 H0 L13 48 Z M320 24 H274 V72 H320 L307 48 Z"/>
      <path class="rb-fold" d="M30 60 L46 62 V72 Z M290 60 L274 62 V72 Z"/>
      <path d="M30 12 Q160 -2 290 12 V60 Q160 46 30 60 Z" fill="url(#atRibG)"/>
      <path class="rb-hi" d="M38 15.5 Q160 3 282 15.5" fill="none"/><path class="rb-lo" d="M30 60 Q160 46 290 60" fill="none"/></svg>`;
  // big screens: the whole card grows with the window (1 at 1280 × 800, up to 1.5) — phones and tablets keep 1 (user 2026-12-29: PC에서 작은 감)
  function atFit() { const card = document.querySelector('#attend .at-in'); if (card) card.style.setProperty('--atk', Math.min(1.5, Math.max(1, Math.min(innerWidth / 1280, innerHeight / 800))).toFixed(3)); }
  function attend(leave) {
    const el = $('#attend'), a = attended(), nx = D.weeks[cur];   // nx = next week (none after week 7)
    let k0 = 0;
    const st = w => { const k = w.n === cur ? 'now' : a[w.n] ? 'on' : w.n < cur ? 'miss' : 'off';
      return `<li class="at-st ${k}" style="--c:${WEEKC[w.n - 1]};--t:${TILT[w.n - 1]}deg;--k:${k === 'on' ? k0++ : 0}"><span class="at-slot">${spot(w.n)}${k === 'on' || k === 'now' ? seal(w.n) : ''}</span><small>${w.label.split(' – ').map((d, i) => `<span>${i ? '~' : ''}${d}</span>`).join('')}</small></li>`; };   // the week's span, not one day (user 2026-12-29)
    const count = D.weeks.filter(w => a[w.n] || w.n === cur).length;
    el.innerHTML = `${GRAIN}<div class="at-in" role="dialog" aria-modal="true" aria-labelledby="atT" tabindex="-1" style="--c:${WEEKC[cur - 1]}">
        <div class="at-fr"><img src="assets/img/chars/nunu-jump.webp" alt=""></div>
        <h2 class="at-rib" id="atT">${RIBBON}<span>Week ${cur} 출석 도장</span></h2>
        <div class="at-card">
          <ol class="at-row" aria-label="7주 출석, ${count}주 출석">${D.weeks.map(st).join('')}</ol></div>
        <p class="at-next">${nx ? `다음 주 월요일 <b>${nx.open}</b>에 <b style="color:${WEEKC[nx.n - 1]}">Week ${nx.n}</b>가 열려요` : '입학하면 교실에서 또 만나요'}</p>
        <div class="at-btns"><button class="at-stay" id="atStay">더 놀래요</button><button class="at-go" id="atGo">${nx ? '다음 주에 또 올게요' : '안녕!'}</button></div>
      </div>`;
    el.hidden = false; atFit();
    let gone = false;
    const close = () => { gone = true; el.hidden = true; el.onclick = null; };
    el.onclick = e => { if (e.target === el) close(); };
    $('#atStay').onclick = close;
    $('#atGo').onclick = () => { close(); leave(); };
    const card = el.querySelector('.at-in'), slot = el.querySelector('.at-st.now');
    card.focus();   // the dialog itself takes focus (Tab reaches the buttons) — no focus ring sitting on a button
    const ink = () => { if (!gone) slot.classList.add('inked'); };
    if (RM.matches) { ink(); return; }
    // after the card rises and the earlier weeks' stamps pop in one by one: the tool comes down on this week
    setTimeout(() => {
      if (gone) return;
      // measured on screen, placed inside the card: the card may be scaled up on big screens (--atk), so screen px / k = card px
      const C0 = card.getBoundingClientRect(), R0 = slot.querySelector('.at-slot').getBoundingClientRect(), k = C0.width / card.offsetWidth || 1;
      const c = { left: 0, top: 0 }, r = { left: (R0.left - C0.left) / k, top: (R0.top - C0.top) / k, width: R0.width / k, height: R0.height / k, bottom: (R0.bottom - C0.top) / k };
      // the tool (Figma AI 142:4, user's pick C 2026-12-29) leans 20° in its picture: it turns -20° to land with the pad flat; it turns
      // about the pad's middle (47.6 % 83.9 % of the picture), which lands on the stamp's spot. Pad = 55 % of its width, ~1.1 × the spot
      const tw = Math.max(80, r.width * 2), th = tw * 420 / 370, OX = .476, OY = .839;
      const tool = document.createElement('i'); tool.className = 'at-tool';
      Object.assign(tool.style, { width: tw + 'px', height: th + 'px', left: r.left - c.left + r.width / 2 - tw * OX + 'px', top: r.top - c.top + r.height * .42 - th * OY + 'px' });
      tool.innerHTML = `<img src="assets/img/winter/stamp.webp?v=2" alt="" draggable="false">`;
      card.appendChild(tool);
      const T = 1500, HIT = .42;   // the slam lands at 42 % of the move
      tool.animate([
        { transform: 'translate(90px, -230px) rotate(18deg)', opacity: 0, offset: 0 },
        { transform: 'translate(0, -64px) rotate(-8deg)', opacity: 1, offset: .2, easing: 'ease-in-out' },
        { transform: 'translate(6px, -100px) rotate(2deg) scale(1.05)', offset: .34, easing: 'cubic-bezier(.6, 0, 1, .6)' },
        { transform: 'translate(0, 0) rotate(-20deg) scale(1)', offset: HIT },
        { transform: 'translate(0, 2px) rotate(-20deg) scale(1.08, .86)', offset: .47 },
        { transform: 'translate(0, 0) rotate(-20deg) scale(1)', offset: .56, easing: 'ease-out' },
        { transform: 'translate(-6px, -88px) rotate(-6deg)', opacity: 1, offset: .74, easing: 'ease-in' },
        { transform: 'translate(170px, -280px) rotate(26deg)', opacity: 0, offset: 1 },
      ], { duration: T, fill: 'forwards' }).onfinish = () => tool.remove();
      setTimeout(() => {   // 쾅: the ink, a thud through the card, impact lines, ink splashes, a ring, the word, confetti
        if (gone) return;
        ink(); card.animate([{ transform: 'none' }, { transform: 'translate(0, 6px) scale(1.006, .994)' }, { transform: 'translate(-3px, -2px)' }, { transform: 'translate(2px, 1px)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
        const x = r.left - c.left + r.width / 2, y = r.top - c.top + r.height / 2, add = (cls, css) => { const e = document.createElement('i'); e.className = cls; Object.assign(e.style, css); card.appendChild(e); return e; };
        const ring = add('at-ring', { left: x + 'px', top: y + 'px', width: r.width + 'px', height: r.height + 'px' });
        ring.animate([{ transform: 'translate(-50%, -50%) scale(.8)', opacity: .8 }, { transform: 'translate(-50%, -50%) scale(1.9)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2, .8, .3, 1)' }).onfinish = () => ring.remove();
        [-150, -125, -100, -80, -55, -30].forEach((deg, i) => {   // comic impact lines fanning out over the stamp
          const L = add('at-line', { left: x + 'px', top: y + 'px', width: r.width * (.34 + (i % 2) * .1) + 'px', transform: `rotate(${deg}deg) translateX(${r.width * .78}px)` });
          L.animate([{ transform: `rotate(${deg}deg) translateX(${r.width * .62}px) scaleX(.2)`, opacity: 1 }, { transform: `rotate(${deg}deg) translateX(${r.width * .86}px) scaleX(1)`, opacity: 1, offset: .45 },
            { transform: `rotate(${deg}deg) translateX(${r.width * 1.05}px) scaleX(.3)`, opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.2, .8, .3, 1)' }).onfinish = () => L.remove();
        });
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2 + Math.random() * .5, dist = r.width * (.6 + Math.random() * .45), sz = 3 + Math.random() * 6;
          const d = add('at-splash', { left: x + 'px', top: y + 'px', width: sz + 'px', height: sz + 'px' });
          d.animate([{ transform: 'translate(-50%, -50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1)`, opacity: 1, offset: .5 },
            { transform: `translate(calc(-50% + ${Math.cos(ang) * dist * 1.08}px), calc(-50% + ${Math.sin(ang) * dist * 1.08}px)) scale(.9)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2, .8, .3, 1)' }).onfinish = () => d.remove();
        }
        const bang = document.createElement('b'); bang.className = 'at-bang'; bang.textContent = '쾅!';
        Object.assign(bang.style, { left: x + r.width * .85 + 'px', top: y - r.height * .55 + 'px' }); card.appendChild(bang);
        bang.animate([{ transform: 'translate(-50%, -50%) scale(.2) rotate(-20deg)', opacity: 0 }, { transform: 'translate(-50%, -50%) scale(1.25) rotate(10deg)', opacity: 1, offset: .22 },
          { transform: 'translate(-50%, -50%) scale(1) rotate(8deg)', opacity: 1, offset: .7 }, { transform: 'translate(-50%, -85%) scale(.9) rotate(8deg)', opacity: 0 }], { duration: 1150, easing: 'ease-out' }).onfinish = () => bang.remove();
        confetti(slot.querySelector('.at-slot'), 12);
      }, T * HIT);
    }, 700 + k0 * 110);
  }


  // ---------------------------------------------------------------- mount / enter / fit
  // winter: the header's icons are little 3D things (Figma AI 139:2 — user 2026-12-24: "면으로 입체감 있는, 컬러풀해도") instead of line icons
  const HI = WK === 'winter' ? Object.fromEntries(['week', 'menu', 'user', 'out'].map(k => [k, `<img class="ic3d" src="assets/img/winter/ic-${k}.webp?v=1" alt="" draggable="false">`]))
    : { week: IC.cal, menu: IC.menu, user: IC.user, out: IC.out };
  function mount(el, o) {
    root = el; opts = o;
    root.innerHTML = `<header class="htop"><wr-brand id="hBrand" class="hbrand" kind="lock" size="40" word="24"></wr-brand>
        <div class="seg" role="tablist" aria-label="보기 방식">
          <button role="tab" data-view="week">${HI.week}<span>WEEKLY</span></button><button role="tab" data-view="menu">${HI.menu}<span>PLAY ZONE</span></button></div>
        <div class="hwho"><span class="hchip">${HI.user}<span id="hName"></span></span><button class="hout" id="hOut" aria-label="로그아웃" title="로그아웃">${HI.out}</button></div></header>
      <i class="snowfall home-snow" aria-hidden="true"></i>
      <div class="hbody" id="hBody"><nav class="pick" id="hPick"></nav><div class="secs" id="hSecs"></div></div>`;
    // the player and the cheer live on <body>: inside the screen they would be clipped by its rounded, animated canvas
    const layer = document.createElement('div'); layer.className = 'wr-layer';
    layer.innerHTML = `<div class="player" id="player" hidden><div class="pl-top"><button class="pl-x" id="plX" aria-label="닫기">${IC.close}</button><b id="plT"></b></div>
        <iframe id="plF" title="content" allow="autoplay; fullscreen; microphone; camera" allowfullscreen></iframe></div>
      <div class="cheer" id="cheer" hidden></div><div class="attend" id="attend" hidden></div>`;
    document.body.appendChild(layer);
    $('#hOut').onclick = () => attend(o.logout);   // leaving the platform: this week's attendance stamp first
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => fitSeg()); $$('.seg [data-view]').forEach(b => ro.observe(b)); }
    $$('.seg [data-view]').forEach(b => b.onclick = () => {
      if (view === b.dataset.view) { if (WK === 'winter') closeSheet(); else if (view === 'week' && listOpen) toMap(); return; }   // 주차별 again on a week's screen = back to the map
      if (WK === 'winter') { if (busy) return; sheet = null; }
      view = b.dataset.view; put(VIEW, view); draw(); $('#hBody').scrollTo({ top: 0 }); });
    $('#plX').onclick = closePlayer; $('#plF').addEventListener('load', hookExit); addEventListener('resize', atFit);
    addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('#attend').hidden) $('#atStay').click(); else if (!$('#player').hidden) closePlayer(); else if (sheet) closeSheet(); });
    tvIdx = Math.max(0, ALL.filter(x => x.cat === 'abc').findIndex(x => isOpen(x.w)));
    // the friends on the home scenes come alive a little: Tata on the map (not while he hops or the camera moves), Bobo and Nunu by the menus
    WR.liven(() => [...root.querySelectorAll('#wHero:not(.hide) .hb, #mscene .mf')], { ok: () => !busy && !wDrag && !wPinch });
  }
  function enter(name) { $('#hName').textContent = name; markAttend(); draw(); }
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
    size($('#hBrand'), p ? 30 : innerWidth < 900 && innerHeight > 520 ? 34 : 40);   // a smaller lock-up on phones and upright tablets so the header fits
    fitTV();
    if (view === 'week' && MAP && !listOpen && $('#road')) layoutMap();
    if (view === 'week' && WK === 'winter') wFit();
  }
  return { mount, enter, fit };
})();
