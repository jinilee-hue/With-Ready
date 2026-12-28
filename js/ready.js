// With Ready — the way in: title → sign in → home (the home itself is js/home.js).
// A prototype: nothing is checked against a server and nothing leaves the device. The password is never stored; only the parent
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
        <div class="lhead"><wr-brand kind="lock" size="60" word="32"></wr-brand><p class="lsub">입학 전, 아이와 함께 먼저 만나요</p></div>
        <label class="field">${IC.user}<input id="lgId" placeholder="학부모 아이디" autocomplete="username" spellcheck="false"></label>
        <label class="field">${IC.lock}<input id="lgPw" type="password" placeholder="비밀번호" autocomplete="current-password"><button type="button" class="eye" id="lgEye" aria-label="비밀번호 보기">${IC.eye}</button></label>
        <p class="err" id="lgErr"></p>
        <button class="lbtn go" type="submit">${IC.login}<span>로그인</span></button></div>
        <div class="lcol">
        <div class="ldiv"><span>간편 로그인</span></div>
        <button type="button" class="lbtn kakao" data-quick="kakao">${IC.kakao}<span>카카오로 시작하기</span></button>
        <button type="button" class="lbtn naver" data-quick="naver">${IC.naver}<span>네이버로 시작하기</span></button>
        <div class="lrow"><button type="button" class="lghost" id="lgCode">${IC.key}<span>입학 코드</span></button><button type="button" class="lghost" id="lgJoin">${IC.join}<span>회원가입</span></button></div>
        <div class="code" id="lgCodeBox"><div class="cells">${'<input maxlength="1" inputmode="text" autocapitalize="characters" aria-label="입학 코드">'.repeat(6)}</div><button type="button" class="lbtn go" id="lgCodeGo">${IC.next}</button></div></div>
      </form>
    </section>
    <section class="fs login" data-s="signup">
      <i class="snowfall" aria-hidden="true"></i>
      <div class="lg-fr" aria-hidden="true"><img class="bobo" src="assets/img/chars/bobo-point.webp" alt=""><img class="nunu" src="assets/img/chars/nunu-book.webp" alt=""><img class="tata" src="assets/img/chars/tata-stand.webp" alt=""></div>
      <form class="lcard su" id="suForm" autocomplete="off" novalidate>
        <div class="lcol">
        <div class="su-head"><button type="button" class="su-back" id="suBack" aria-label="로그인으로">${IC.prev}</button><b>회원가입</b></div>
        <p class="su-sub">학부모님 정보로 가입하고, 아이 이름을 알려 주세요.</p>
        <label class="field">${IC.user}<input id="suName" placeholder="학부모 이름" autocomplete="name"></label>
        <label class="field">${IC.phone}<input id="suPhone" placeholder="휴대폰 번호" inputmode="numeric" autocomplete="tel" maxlength="13"></label>
        <label class="field">${IC.user}<input id="suId" placeholder="아이디 (4자 이상)" autocomplete="username" spellcheck="false"></label></div>
        <div class="lcol">
        <label class="field">${IC.lock}<input id="suPw" type="password" placeholder="비밀번호 (6자 이상)" autocomplete="new-password"><button type="button" class="eye" id="suEye" aria-label="비밀번호 보기">${IC.eye}</button></label>
        <label class="field">${IC.child}<input id="suKid" placeholder="아이 이름" autocomplete="off"></label>
        <label class="agree"><input type="checkbox" id="suAgree"><i>${IC.check}</i><span><b>[필수]</b> 이용약관 · 개인정보 수집·이용에 동의합니다</span></label>
        <p class="err" id="suErr"></p>
        <button class="lbtn go" type="submit">${IC.join}<span>가입하기</span></button>
        <p class="su-foot">이미 계정이 있나요? <button type="button" class="su-link" id="suLogin">로그인</button></p></div>
      </form>
    </section>
    <section class="fs home" data-s="home"></section>`;

  const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
  function show(s) {
    $$('.fs').forEach(el => el.classList.toggle('on', el.dataset.s === s));
    if (s === 'home') WRHome.enter(get(AUTH, {}).id || 'Guest');
    if (s === 'login') setTimeout(() => { if (matchMedia('(pointer: fine)').matches) $('#lgId').focus(); }, 300);
    if (s === 'signup') setTimeout(() => { if (matchMedia('(pointer: fine)').matches) $('#suName').focus(); }, 300);
  }
  const signIn = (id, via) => { put(AUTH, { id, via, at: Date.now() }); show('home'); };

  // title: the bar fills while the app warms up, then Get started
  function splash() {
    show('splash');
    let p = 0; const bar = $('#spBar');
    const iv = setInterval(() => { p = Math.min(1, p + .06 + Math.random() * .05); bar.style.width = p * 100 + '%'; if (p >= 1) { clearInterval(iv); $('#spGo').classList.add('in'); } }, 90);
  }
  $('#spGo').onclick = () => show(get(AUTH, null) ? 'home' : 'login');

  // sign in: parent ID + password, Kakao / Naver (look-only = guest — Apple comes back if there is an iOS app), an entrance code from the
  // campus, or sign up
  $('#lgEye').onclick = () => { const i = $('#lgPw'); i.type = i.type === 'password' ? 'text' : 'password'; $('#lgEye').classList.toggle('on', i.type === 'text'); };
  $('#lgForm').onsubmit = e => {
    e.preventDefault();
    const id = $('#lgId').value.trim(), pw = $('#lgPw').value;
    if (!id) { $('#lgErr').textContent = '학부모 아이디를 입력해 주세요.'; shake($('#lgId').closest('.field')); return; }
    if (!pw) { $('#lgErr').textContent = '비밀번호를 입력해 주세요.'; shake($('#lgPw').closest('.field')); return; }
    $('#lgErr').textContent = ''; $('#lgPw').value = '';
    signIn(id, 'id');
  };
  $$('[data-quick]').forEach(b => b.onclick = () => signIn('Guest', b.dataset.quick));
  // sign up (user 2026-12-22 — instead of 둘러보기; ?demo still opens the app without signing in): parent name, phone, ID, password,
  // child's name, one required agreement. A prototype: nothing is sent anywhere; only the ID is kept, like sign-in
  $('#lgJoin').onclick = () => show('signup');
  $('#suBack').onclick = $('#suLogin').onclick = () => show('login');
  $('#suEye').onclick = () => { const i = $('#suPw'); i.type = i.type === 'password' ? 'text' : 'password'; $('#suEye').classList.toggle('on', i.type === 'text'); };
  $('#suPhone').oninput = e => { const d = e.target.value.replace(/\D/g, '').slice(0, 11);   // 010-1234-5678
    e.target.value = d.length > 7 ? `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}` : d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d; };
  $('#suForm').onsubmit = e => {
    e.preventDefault();
    const v = id => $(id).value.trim(), err = (msg, id) => { $('#suErr').textContent = msg; shake(id === '#suAgree' ? $('.agree') : $(id).closest('.field')); };
    if (!v('#suName')) return err('학부모 이름을 입력해 주세요.', '#suName');
    if (v('#suPhone').replace(/\D/g, '').length < 10) return err('휴대폰 번호를 확인해 주세요.', '#suPhone');
    if (v('#suId').length < 4) return err('아이디는 4자 이상이에요.', '#suId');
    if ($('#suPw').value.length < 6) return err('비밀번호는 6자 이상이에요.', '#suPw');
    if (!v('#suKid')) return err('아이 이름을 입력해 주세요.', '#suKid');
    if (!$('#suAgree').checked) return err('약관에 동의해 주세요.', '#suAgree');
    $('#suErr').textContent = ''; $('#suPw').value = '';
    signIn(v('#suId'), 'signup');
  };
  $('#lgCode').onclick = () => { const open = $('#lgCodeBox').classList.toggle('open'); $('#lgCode').classList.toggle('on', open); if (open) $('#lgCodeBox input').focus(); };
  const cells = $$('#lgCodeBox input');
  cells.forEach((c, i) => {
    c.oninput = () => { c.value = c.value.replace(/[^0-9a-z]/gi, '').slice(-1).toUpperCase(); if (c.value && cells[i + 1]) cells[i + 1].focus(); };
    c.onkeydown = e => { if (e.key === 'Backspace' && !c.value && cells[i - 1]) cells[i - 1].focus(); if (e.key === 'Enter') { e.preventDefault(); $('#lgCodeGo').click(); } };
  });
  $('#lgCodeGo').onclick = () => {
    const code = cells.map(c => c.value).join('');
    if (code.length < 6) { shake($('#lgCodeBox .cells')); return; }
    signIn('Guest', 'code:' + code);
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
  if (at === 'splash') splash(); else if (at === 'signup') show('signup'); else if (at === 'login') show('login'); else show(get(AUTH, null) ? 'home' : 'login');
})();
