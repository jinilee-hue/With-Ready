// With Ready — the way in: title → sign in → home (the home itself is js/home.js).
// A prototype: nothing is checked against a server and nothing leaves the device. Sign-in = the student's ID only; only that
// ID (or "Guest") goes into localStorage under its own 'wr.' prefix, so it never mixes with With Family on the same site.
// Test links: ?at=splash | login | home, ?logout clears the sign-in, ?demo signs in as Guest, ?bg=2 the second set of background pictures
// (+ home.js: ?week=N ?wk=box|road ?view=week|menu).
(() => {
  const AUTH = 'wr.auth';
  const Q0 = new URLSearchParams(location.search);   // background sets (tokens in ready.css): ?bg=2 the other road, ?tex=clay the first clay pictures
  if (['2', 'school'].includes(Q0.get('bg'))) document.documentElement.dataset.bg = Q0.get('bg');   // ?bg=school: the sign-in picture before the winter village
  if (Q0.get('tex') === 'clay') document.documentElement.dataset.tex = 'clay';
  const { get, put, esc, IC, fsOf, shake } = WR;

  // the cards on the title fan: the three friends and first picture words (no lesson content — that comes later)
  const CARDS = [
    { name: 'Bobo', c: 'var(--k-blue)', art: 'assets/img/chars/bobo-jump.webp', kid: true },
    { name: 'apple', c: 'var(--k-pink)', art: 'assets/img/words/apple.webp' },
    { name: 'Tata', c: 'var(--k-orange)', art: 'assets/img/chars/tata-jump.webp', kid: true },
    { name: 'sun', c: 'var(--k-purple)', art: 'assets/img/words/sun.webp' },
    { name: 'Nunu', c: 'var(--k-teal)', art: 'assets/img/chars/nunu-jump.webp', kid: true },
    { name: 'ball', c: 'var(--k-sky)', art: 'assets/img/words/ball.webp' },
    { name: 'cat', c: 'var(--k-coral)', art: 'assets/img/words/cat.webp' },
    { name: 'fish', c: 'var(--k-green)', art: 'assets/img/words/fish.webp' },
  ];
  const face = x => `<div class="face" style="--c:${x.c};--fs:${fsOf(x.name)}"><img class="hero${x.kid ? ' kid' : ''}" src="${x.art}" alt="" draggable="false">
      <div class="ctext"><b>${esc(x.name)}</b></div></div>`;

  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="fs splash" data-s="splash">
      <div class="fan" aria-hidden="true">${CARDS.slice(0, 7).map((x, i) => `<div class="fan-card" style="--i:${i}">${face(x)}</div>`).join('')}</div>
      <div class="sp-txt"><wr-brand id="spBrand" kind="lock" size="104" word="58"></wr-brand>
        <p class="tag">Sing · Play · Get ready</p>
        <div class="sp-load"><i id="spBar"></i></div>
        <button class="primary" id="spGo">Get started ${IC.next}</button>
        <small class="fine">POLY · 5세 유치부 입학 준비</small></div>
    </section>
    <section class="fs login" data-s="login">
      <i class="snowfall" aria-hidden="true"></i>
      <div class="lg-fr" aria-hidden="true"><img class="bobo" src="assets/img/chars/bobo-point.webp" alt=""><img class="nunu" src="assets/img/chars/nunu-book.webp" alt=""><img class="tata" src="assets/img/chars/tata-stand.webp" alt=""></div>
      <form class="lcard" id="lgForm" autocomplete="off" novalidate>
        <div class="lcol">
        <div class="lhead"><wr-brand kind="lock" size="60" word="32"></wr-brand></div><!-- no line under the name (user 2026-12-30) -->
        <label class="field">${IC.user}<input id="lgId" placeholder="폴리 학생 아이디" autocomplete="username" spellcheck="false" autocapitalize="off"></label>
        <p class="err" id="lgErr"></p>
        <button class="lbtn go" type="submit">${IC.login}<span>로그인</span></button>
        <p class="lnote">본 콘텐츠는 2027학년도 유치부 신규 등록생 전용 서비스입니다.<br>PC 및 태블릿 PC 환경에 최적화되어 있습니다.</p></div>
      </form>
    </section>
    <section class="fs home" data-s="home"></section>
    <p class="ai-notice">본 콘텐츠는 AI가 생성한 내용을 포함하고 있습니다.</p>`;   // AI notice: sign-in + home (user 2026-12-30)

  const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
  // phones: the AI notice shows for about 5 s each time sign-in or home opens, then fades (user 2026-12-30: on an iPhone SE it sat on
  // G-Learning; the company guide asks for the notice on the intro screen and allows a first-screen notice) — css/ready.css .peek
  const note = $('.ai-notice');
  note.addEventListener('animationend', () => note.classList.remove('peek'));
  const peekNote = () => { note.classList.remove('peek'); void note.offsetWidth; note.classList.add('peek'); };
  function show(s) {
    $$('.fs').forEach(el => el.classList.toggle('on', el.dataset.s === s));
    app.dataset.s = s;                                  // (css: the AI notice shows on sign-in and home)
    if (s === 'login' || s === 'home') peekNote();
    if (s === 'home') WRHome.enter(get(AUTH, {}).id || 'Guest');
    if (s === 'login') setTimeout(() => { if (matchMedia('(pointer: fine)').matches) $('#lgId').focus(); }, 300);
  }
  const signIn = (id, via) => { put(AUTH, { id, via, at: Date.now() }); show('home'); };

  // title: the bar fills while the app warms up, then Get started
  function splash() {
    show('splash');
    let p = 0; const bar = $('#spBar');
    const iv = setInterval(() => { p = Math.min(1, p + .06 + Math.random() * .05); bar.style.width = p * 100 + '%'; if (p >= 1) { clearInterval(iv); $('#spGo').classList.add('in'); } }, 90);
  }
  $('#spGo').onclick = () => show(get(AUTH, null) ? 'home' : 'login');

  // sign in: the student's ID only — the one issued at pre-registration (user 2026-12-30: no password, no quick sign-in, no entrance
  // code, no sign-up)
  $('#lgForm').onsubmit = e => {
    e.preventDefault();
    const id = $('#lgId').value.trim();
    if (!id) { $('#lgErr').textContent = '폴리 학생 아이디를 입력해 주세요.'; shake($('#lgId').closest('.field')); return; }
    $('#lgErr').textContent = '';
    signIn(id, 'id');
  };
  $$('.fs.login').forEach(el => WR.coverFlag(el, .5));   // the POLY flag on the school, sharp
  WR.liven(() => $$('.fs.login.on .lg-fr img'));          // the three friends hop or wiggle now and then; a tap makes one jump
  $$('.lg-fr img').forEach(i => { i.onclick = () => WR.move(i, 'jump'); WR.blink(i); });
  WRHome.mount($('.fs.home'), { logout: () => { put(AUTH, null); show('login'); } });


  // the title fan and the brand follow the screen size
  function fit() {
    const W = innerWidth, H = innerHeight, phone = W <= 600, low = H <= 520;
    app.classList.toggle('narrow', phone);                     // portrait phones: 5 cards on the fan instead of 7, so they stay readable
    const fanW = phone ? 820 : 1120;
    app.style.setProperty('--fk', Math.min(1, (W - 32) / fanW, low ? .55 : phone ? .62 : (H - 380) / 420).toFixed(3));
    const size = (el, s) => { if (+el.getAttribute('size') !== s) { el.setAttribute('size', s); el.setAttribute('word', Math.round(s * .58)); } };
    size($('#spBrand'), low ? 64 : phone ? 70 : 104);
    WRHome.fit({ phone, low, size });
  }
  addEventListener('resize', fit); fit();

  const q = new URLSearchParams(location.search);
  if (q.has('logout')) put(AUTH, null);
  if (q.has('demo') && !get(AUTH, null)) put(AUTH, { id: 'Guest', via: 'demo', at: Date.now() });
  const at = q.get('at');
  // the title screen is off for now (user 2026-12-22): open straight on sign-in, or home when already signed in; ?at=splash still shows it
  if (at === 'splash') splash(); else if (at === 'login') show('login'); else show(get(AUTH, null) ? 'home' : 'login');
})();
