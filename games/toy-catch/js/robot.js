/* Toy Catch (With-Ready copy) — the robot toy of the pre-school days (js/ready.js).
 *
 * PIVOT's request sheet (체험수업_G-Learning_수정요청_261229.xlsx, Toy Catch 3: "알파벳 대신 단어 이미지 넣기 — 로봇 인형으로
 * 바꾸고 로봇 배에 이미지를 넣으면 어떨까요?"; user 2026-12-29: "로봇 인형으로 바꾸고 로봇 배에 단어 이미지를 넣어 주세요"):
 * a soft candy-plastic robot — boxy body with a framed screen on its belly showing the word's Constella picture,
 * a round-cornered head with a navy face screen, two glowing eyes and a smile, two springy antennae, little arms and
 * feet. Built from three.js shapes here (no generated art), so every robot is the same toy in one of three colours and
 * only the belly picture tells them apart — the picture is what the child reads.
 *
 * Robot.build({ kind, word, sound, pic, color }) returns the same plush object game.js uses for a friend (friends.js
 * build): root > hang > seat > face, top / width / span / pivotY / gripY / neckY / widthAt / widthMid / topAt /
 * setGrip3d (the claw holds it round its neck, game.js gripOf), bump / excite / cheer / hold / nope / lookAt / lit /
 * update / pose / poseStop, the contact shadow (blob), is3d (it spins once as the prize), icon = the word picture
 * (tray, result card). Sizes: game.js PS = 1.3 scales it in the machine.
 */
(function () {
  'use strict';
  const T = THREE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (a, b, k) => a + (b - a) * k;

  /* model units (the whole toy is scaled by RS so it stands as tall as a friend, ~1.3) */
  const B = { w: 0.98, h: 0.80, d: 0.56, r: 0.12, y0: 0.13 };          // body (bottom at y0)
  const NECK = { r: 0.13, h: 0.07 };
  const HD = { w: 0.70, h: 0.33, d: 0.52, r: 0.11 };                    // head
  const ANT = { x: 0.21, h: 0.09, tilt: 0.38, ball: 0.048 };            // antennae on the head's top corners
  const ARM = { r: 0.072, len: 0.17, x: B.w / 2 + 0.035, y: 0.80 };    // shoulder pivot (arms hang from it)
  /* the belly screen as big as the body's front allows (PIVOT's 2nd feedback 2026-12-30, Toy Catch 7: "보기 이미지가 작아요 →
     이미지 최대한 확대 … 전자판처럼"): the frame reaches the body's rounded edges (sunk into them, no gap at the sides) */
  const SCR = { w: 0.84, h: 0.66, r: 0.08 };                            // the belly screen (picture area)
  const BEZ = { w: 0.92, h: 0.74, r: 0.11 };                            // its coloured frame
  const yBodyTop = B.y0 + B.h, yNeckTop = yBodyTop + NECK.h, yHeadTop = yNeckTop + HD.h;
  const yAntTop = yHeadTop + ANT.h * Math.cos(ANT.tilt) + ANT.ball;
  /* 1.5 tall (×1.15 a friend's 1.3): PIVOT's 2nd round of feedback 2026-12-30, Toy Catch 6 — "인형 크기 키우기" */
  const RS = 1.5 / yAntTop;

  /* soft pastel candy-plastic shells, each with one strong trim colour (3rd feedback 2026-12-30, Toy Catch 1: "로봇이 하얗게
     되어 있어 잘 보이지 않아요" → user: colour back, a soft pastel that isn't too strong). 2nd feedback (Toy Catch 6: "가챠 공에
     묻혀") was about the old mid pastels (#7fdcc5 …), the balls' own colours: these are lighter and greyer than any ball, and the
     colour that tells the three toys apart stays saturated on the screen frame, neck, feet, shoulders and ear bolts; accent =
     the candy balls on the antennae, hands and shoulder lights */
  // card = the belly screen behind the picture (4th feedback 2026-12-31, Toy Catch 2: "로봇 카드를 하얗게 하니, 하얀 오브젝트들은
  // 묻히게 되어서 흰색이 아닌 로봇 색깔에 맞는 연한 색" — PIVOT's swatches 민트 화이트 #F2FCF9 · 라벤더 화이트 #F5F0FA · 블루 화이트 #F1F7FE;
  // too faint to see, so the user's own swatches 2026-12-31: 연한 민트 #D5F1EA · 연한 라벤더 #E4D9F4 · 연한 블루 #D8E7FA)
  const COLORS = [
    { body: '#6fd6bb', trim: '#14b8a6', frame: '#2cc9b4', accent: '#ffc21a', card: '#d5f1ea' },   // mint
    { body: '#84b6ff', trim: '#3b82f6', frame: '#4f93ff', accent: '#ff5fa8', card: '#d8e7fa' },   // sky
    { body: '#b496ff', trim: '#8b5cf6', frame: '#9b6dff', accent: '#ffc21a', card: '#e4d9f4' },   // lavender
  ];


  /* a box with round edges: a finely divided box whose points are pushed out from the inner box by r (normals point
     straight out of the rounding, so no seams along the edges) */
  const geoCache = {};
  function rbox(w, h, d, r, seg = 22) {
    const key = [w, h, d, r, seg].join(',');
    if (geoCache[key]) return geoCache[key];
    const g = new T.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal;
    const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r, v = new T.Vector3(), c = new T.Vector3(), dv = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      c.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz));
      dv.subVectors(v, c);
      const L = dv.length();
      if (L > 1e-7) { dv.divideScalar(L); v.copy(c).addScaledVector(dv, r); n.setXYZ(i, dv.x, dv.y, dv.z); }
      p.setXYZ(i, v.x, v.y, v.z);
    }
    return (geoCache[key] = g);
  }
  /* a flat rounded rectangle (uv 0..1 over its box), optionally extruded with a soft bevel */
  function rrect(w, h, r, depth = 0, bevel = 0) {
    const key = ['rr', w, h, r, depth, bevel].join(',');
    if (geoCache[key]) return geoCache[key];
    const s = new T.Shape(), x0 = -w / 2, y0 = -h / 2;
    s.moveTo(x0 + r, y0); s.lineTo(x0 + w - r, y0); s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
    s.lineTo(x0 + w, y0 + h - r); s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
    s.lineTo(x0 + r, y0 + h); s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
    s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
    const g = depth ? new T.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 14 })
      : new T.ShapeGeometry(s, 14);
    if (!depth) {
      const p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / w, (p.getY(i) - y0) / h);
    }
    return (geoCache[key] = g);
  }

  /* the belly screen: the machine panel's little LCD (navy, a faint grid, a soft glow — machine.js drawScreen) with the
     word's picture filling it: the picture's own drawn part (its alpha box, not the square with its margins) is fitted to
     the screen, and a soft white glow round it keeps dark parts (shoes, hair) apart from the navy. Drawn when its image
     has loaded; an opaque, unlit picture — no sorting with the machine's glass, true colours like the friends' pictures */
  // 3rd feedback (2026-12-30, user: "이미지 카드 배경은 흰색으로"): the screen is white again; ?scr=lcd = the navy LCD, to compare
  const LCD = /[?&]scr=lcd(&|$)/.test(location.search);
  function picBox(im) {
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return x1 < 0 ? { x: 0, y: 0, w: c.width, h: c.height } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  function screenTex(pic, card) {
    const W = 640, H = Math.round(W * SCR.h / SCR.w);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const paint = (im) => {
      if (LCD) {
        g.fillStyle = '#101a3a'; g.fillRect(0, 0, W, H);
        const glow = g.createRadialGradient(W / 2, H / 2, H * 0.08, W / 2, H / 2, W * 0.6);
        glow.addColorStop(0, 'rgba(95,242,255,0.22)'); glow.addColorStop(1, 'rgba(95,242,255,0)');
        g.fillStyle = glow; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(80,140,255,0.16)'; g.lineWidth = 2;
        const step = W / 20;
        for (let x = step; x < W; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        for (let y = step; y < H; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      } else {
        g.fillStyle = card || '#ffffff'; g.fillRect(0, 0, W, H);
      }
      if (im) {
        const b = picBox(im), k = Math.min(W * 0.9 / b.w, H * 0.9 / b.h), w = b.w * k, h = b.h * k;
        if (LCD) { g.shadowColor = 'rgba(255,255,255,0.95)'; g.shadowBlur = 16; }
        g.drawImage(im, b.x, b.y, b.w, b.h, (W - w) / 2, (H - h) / 2, w, h);
        g.shadowBlur = 0;
      }
    };
    paint(null);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    if (pic) { const im = new Image(); im.onload = () => { paint(im); tex.needsUpdate = true; }; im.src = pic; }
    return tex;
  }

  let blobTex = null;
  function blobMat() {
    if (!blobTex) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const g = cv.getContext('2d'), grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      grd.addColorStop(0, 'rgba(40,30,70,0.42)'); grd.addColorStop(0.6, 'rgba(40,30,70,0.16)'); grd.addColorStop(1, 'rgba(40,30,70,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      blobTex = new T.CanvasTexture(cv);
    }
    return new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 1 });
  }

  const SPH = new T.SphereGeometry(1, 48, 32);
  const tmp = new T.Vector3(), tmpQ = new T.Quaternion(), tmpE = new T.Euler();

  function build(o) {
    const col = COLORS[(o.color || 0) % COLORS.length];
    const candy = (c, rough = 0.5) => {
      const m = window.Mats ? Mats.candy(c, { rough }).clone() : new T.MeshStandardMaterial({ color: c, roughness: rough });
      if (window.Mats) { m.onBeforeCompile = Mats.candy(c, { rough }).onBeforeCompile; m.customProgramCacheKey = () => 'candy'; }
      return m;
    };
    const mBody = candy(col.body, 0.55), mTrim = candy(col.trim, 0.5), mAcc = candy(col.accent, 0.35), mFrame = candy(col.frame || '#ffffff', 0.4);
    const mVisor = new T.MeshStandardMaterial({ color: '#28305e', roughness: 0.22, metalness: 0 });
    const mGlow = new T.MeshBasicMaterial({ color: '#a7f2ff', toneMapped: false });
    const mCheek = new T.MeshBasicMaterial({ color: '#ff9cc6', toneMapped: false });
    const lits = [mBody, mTrim];

    const P = { kind: o.kind, word: o.word, sound: o.sound || o.word[0], icon: o.pic, robot: true };
    P.root = new T.Group(); P.root.name = o.kind;
    P.hang = new T.Group(); P.root.add(P.hang);
    P.seat = new T.Group(); P.hang.add(P.seat);
    P.face = new T.Group(); P.seat.add(P.face);
    const model = new T.Group(); model.scale.setScalar(RS); P.face.add(model);
    const meshes = [];
    const add = (geo, mat, parent, pos, opt = {}) => {
      const m = new T.Mesh(geo, mat);
      if (pos) m.position.set(pos[0], pos[1], pos[2]);
      if (opt.rot) m.rotation.set(opt.rot[0], opt.rot[1], opt.rot[2]);
      if (opt.scale) m.scale.set(opt.scale[0], opt.scale[1], opt.scale[2]);
      m.castShadow = opt.cast !== false;
      Object.defineProperty(m.userData, 'plush', { value: P, enumerable: false, configurable: true });
      parent.add(m); meshes.push(m);
      return m;
    };

    // feet and legs
    for (const s of [-1, 1]) {
      add(rbox(0.22, 0.09, 0.28, 0.04, 10), mTrim, model, [s * 0.21, 0.045, 0.03]);
      add(new T.CapsuleGeometry(0.075, 0.03, 8, 24), mBody, model, [s * 0.21, 0.11, 0]);
    }
    // body + the belly screen in its white frame
    add(rbox(B.w, B.h, B.d, B.r), mBody, model, [0, B.y0 + B.h / 2, 0]);
    const yScr = B.y0 + B.h / 2;
    add(rrect(BEZ.w, BEZ.h, BEZ.r, 0.07, 0.012), mFrame, model, [0, yScr, B.d / 2 - 0.067]);
    const scr = add(rrect(SCR.w, SCR.h, SCR.r), new T.MeshBasicMaterial({ map: screenTex(o.pic, col.card), toneMapped: false }), model, [0, yScr, B.d / 2 + 0.017], { cast: false });
    P.screen = scr;
    // little lights on the shoulders, on the body's top (the bigger frame took their place on the front edge)
    for (const s of [-1, 1]) add(SPH, mAcc, model, [s * 0.36, yBodyTop - 0.004, B.d / 2 - 0.07], { scale: [0.03, 0.02, 0.03] });
    // arms on shoulder pivots (they swing: cheering, waving, dangling while held)
    const arms = [-1, 1].map(s => {
      const g = new T.Group(); g.position.set(s * ARM.x, ARM.y, 0); model.add(g);
      add(SPH, mTrim, g, [0, 0, 0], { scale: [0.085, 0.085, 0.085] });
      add(new T.CapsuleGeometry(ARM.r, ARM.len, 8, 24), mBody, g, [s * 0.02, -ARM.len / 2 - 0.04, 0]);
      add(SPH, mAcc, g, [s * 0.025, -ARM.len - 0.11, 0], { scale: [0.088, 0.088, 0.088] });
      g.rotation.z = s * 0.16;
      return g;
    });
    // neck + head
    add(new T.CylinderGeometry(NECK.r, NECK.r * 1.08, NECK.h + 0.04, 40), mTrim, model, [0, yBodyTop + NECK.h / 2, 0]);
    const head = new T.Group(); head.position.y = yNeckTop + HD.h / 2; model.add(head);
    add(rbox(HD.w, HD.h, HD.d, HD.r), mBody, head, [0, 0, 0]);
    add(rrect(0.54, 0.235, 0.09, 0.02, 0.01), mVisor, head, [0, -0.005, HD.d / 2 - 0.018]);
    const eyes = [-1, 1].map(s => {
      const e = add(new T.CircleGeometry(0.052, 36), mGlow, head, [s * 0.115, 0.015, HD.d / 2 + 0.014], { cast: false });
      e.scale.y = 1.2;
      add(new T.CircleGeometry(0.016, 20), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), e, [s * -0.012, 0.018, 0.001], { cast: false });
      return e;
    });
    add(new T.TorusGeometry(0.04, 0.009, 8, 28, Math.PI), mGlow, head, [0, -0.052, HD.d / 2 + 0.014], { rot: [0, 0, Math.PI], cast: false });
    for (const s of [-1, 1]) add(new T.CircleGeometry(0.024, 24), mCheek, head, [s * 0.2, -0.045, HD.d / 2 + 0.013], { cast: false });
    // ear bolts
    for (const s of [-1, 1]) {
      add(new T.CylinderGeometry(0.065, 0.065, 0.05, 36), mTrim, head, [s * (HD.w / 2 + 0.015), 0, 0], { rot: [0, 0, Math.PI / 2] });
      add(SPH, mAcc, head, [s * (HD.w / 2 + 0.043), 0, 0], { scale: [0.018, 0.035, 0.035] });
    }
    // antennae: springy stalks with candy balls
    const ants = [-1, 1].map(s => {
      const g = new T.Group(); g.position.set(s * ANT.x, HD.h / 2 - 0.01, 0); g.rotation.z = -s * ANT.tilt; head.add(g);
      add(new T.CylinderGeometry(0.016, 0.02, ANT.h, 16), mTrim, g, [0, ANT.h / 2, 0]);
      add(SPH, mAcc, g, [0, ANT.h + ANT.ball * 0.7, 0], { scale: [ANT.ball, ANT.ball, ANT.ball] });
      return g;
    });
    // an invisible box round the whole toy for taps (the arms and head between the parts count too)
    const hitM = new T.MeshBasicMaterial({ visible: false });
    const hit = new T.Mesh(new T.BoxGeometry(B.w + 0.3, yAntTop, B.d), hitM);
    hit.position.y = yAntTop / 2;
    Object.defineProperty(hit.userData, 'plush', { value: P, enumerable: false, configurable: true });
    model.add(hit);

    // soft contact shadow
    const sh = new T.Mesh(new T.PlaneGeometry(1, 1), blobMat());
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.015; sh.scale.set(B.w * RS * 1.05, B.d * RS * 1.15, 1);
    sh.renderOrder = 2; sh.raycast = () => {};
    P.root.add(sh); P.blob = sh;

    /* sizes for game.js (scale 1 = the toy's own size before PS) */
    const halfBody = (y) => {                            // the body's half width at model height y (its round edges)
      const dy = Math.max(0, Math.max(B.y0 + B.r - y, y - (yBodyTop - B.r)));
      return dy >= B.r ? 0 : B.w / 2 - B.r + Math.sqrt(B.r * B.r - dy * dy);
    };
    const armTop = ARM.y + 0.085, armBot = ARM.y - ARM.len - 0.2;
    function halfAt(y) {                                  // model units in, model units out
      if (y < 0) return 0;
      if (y < B.y0) return 0.32;
      if (y < yBodyTop) return Math.max(halfBody(y), y > armBot && y < armTop ? ARM.x + 0.1 : 0);
      if (y < yNeckTop) return NECK.r;
      if (y < yHeadTop) { const m = y - (yNeckTop + HD.h / 2); return Math.abs(m) < 0.065 ? HD.w / 2 + 0.06 : HD.w / 2; }
      if (y < yAntTop) return ANT.x + 0.06;
      return 0;
    }
    function topAt(x) {                                   // model units
      const a = Math.abs(x);
      if (a > ANT.x - 0.06 && a < ANT.x + 0.1) return yAntTop;
      if (a <= HD.w / 2) { const e = Math.max(0, a - (HD.w / 2 - HD.r)); return yHeadTop - (HD.r - Math.sqrt(Math.max(0, HD.r * HD.r - e * e))); }
      if (a <= HD.w / 2 + 0.06) return yNeckTop + HD.h / 2 + 0.065;
      if (a <= B.w / 2) { const e = Math.max(0, a - (B.w / 2 - B.r)); return yBodyTop - (B.r - Math.sqrt(Math.max(0, B.r * B.r - e * e))); }
      if (a <= ARM.x + 0.1) return armTop;
      return 0;
    }
    P.top = yAntTop * RS;
    P.width = (2 * ARM.x + 0.2) * RS;
    P.span = [-P.width / 2, P.width / 2];
    P.neckY = (yBodyTop + NECK.h / 2) * RS;
    P.pivotY = P.neckY; P.gripY = P.neckY;
    P.headR = [HD.w / 2 * RS, HD.h / 2 * RS, HD.w / 2 * RS * 0.8];
    P.gripR = NECK.r * RS;
    P.widthAt = (y) => halfAt(y / RS) * RS;
    P.widthMid = P.widthAt;
    P.topAt = (x) => topAt(x / RS) * RS;
    P.setGrip3d = (y) => { P.pivotY = y; };
    P.alphaAt = () => 255;
    P.hang.position.y = P.pivotY; P.seat.position.y = -P.pivotY;

    P.phase = Math.random() * 10;
    P.is3d = true;
    P.faceCam = true;
    P.tilt = 0;
    P.st = { excite: 0, ek: 0, cheer: 0, ck: 0, held: 0, hk: 0, nope: 0, nopeT: 0, look: null, lean: 0, sq: 1, sqv: 0,
      wave: 0, wk: 0, blink: 1 + Math.random() * 3, bl: 0, av: [0, 0], ar: [0, 0], lit: 0 };
    P.bump = (k) => { P.st.sqv -= k * 3.5; P.st.av[0] += k * 4; P.st.av[1] -= k * 4; };
    P.excite = (v) => { P.st.excite = v; };
    P.cheer = (sec = 1.6) => { P.st.cheer = sec; };
    P.hold = (on) => { P.st.held = on ? 1 : 0; };
    P.nope = (sec = 1.0, dir = 1, k = 1) => { P.st.nope = sec; P.st.nopeT = 0; P.st.nopeDir = (dir < 0 ? -1 : 1) * k; };
    P.lookAt = (p) => { P.st.look = p ? p.clone() : null; };
    P.lit = (v) => { P.st.lit = v; };
    P.pose = (k = 1) => { P.st.wave = 1.3 * k; P.st.av[0] += 3; P.st.av[1] -= 3; };   // waves both arms, antennae boing
    P.poseStop = () => { P.st.wave = 0; };

    P.update = function (dt, t) {
      const s = P.st, ph = P.phase;
      s.ek = ease(s.ek, s.excite, Math.min(1, dt * 6));
      s.cheer = Math.max(0, s.cheer - dt); s.ck = ease(s.ck, s.cheer > 0 ? 1 : 0, Math.min(1, dt * 7));
      s.hk = ease(s.hk, s.held, Math.min(1, dt * 5));
      s.nope = Math.max(0, s.nope - dt); s.nopeT += dt;
      s.wave = Math.max(0, s.wave - dt); s.wk = ease(s.wk, s.wave > 0 ? 1 : 0, Math.min(1, dt * 8));
      const sit = 1 - s.hk;
      // squash & stretch spring (a landing, being grabbed)
      const h1 = Math.min(dt, 1 / 30);
      if (dt > 0) { s.sqv += (-(s.sq - 1) * 260 - s.sqv * 11) * h1; s.sq = clamp(s.sq + s.sqv * h1, 0.75, 1.25); }
      const br = Math.sin(t * 2.3 + ph);
      P.seat.scale.set((1 - 0.012 * br * sit) * (2 - s.sq) ** 0.5, ((1 + 0.015 * br + 0.02 * s.ek) * sit + s.hk) * s.sq, 1);
      const hop = Math.abs(Math.sin(t * 8.5 + ph)) * 0.05 * s.ek + Math.abs(Math.sin(t * 7 + ph * 0.3)) * 0.17 * s.ck;
      P.hang.position.y = P.pivotY;
      P.seat.position.y = -P.pivotY + hop * sit;
      let lean = 0;
      if (s.look) { P.root.getWorldPosition(tmp); lean = clamp(-(s.look.x - tmp.x) * 0.1, -0.13, 0.13); }
      s.lean = ease(s.lean, lean, Math.min(1, dt * 4));
      const nk = s.nope > 0 ? Math.min(1, s.nope * 2) : 0;
      const shake = nk * Math.sin(s.nopeT * 24) * 0.17, rock = -nk * Math.exp(-s.nopeT * 2.2) * Math.sin(s.nopeT * 13) * 0.14 * (s.nopeDir || 1);
      P.seat.rotation.z = (Math.sin(t * 1.1 + ph) * 0.03 + Math.sin(t * 9 + ph) * 0.09 * s.ck + s.lean + rock) * sit;
      P.hang.rotation.z = Math.sin(t * 2.6 + ph) * 0.07 * s.hk + shake * s.hk + P.tilt;
      // arms: a little sway sitting, up and pumping when cheering or waving, hanging loose while held
      arms.forEach((g, i) => {
        const sd = i ? 1 : -1;
        const pump = Math.max(s.ck, s.wk) * (1.9 + 0.45 * Math.sin(t * 11 + i * Math.PI));
        const bob = 0.12 * s.ek * Math.sin(t * 8.5 + ph + i);
        g.rotation.z = sd * (0.16 + 0.04 * Math.sin(t * 1.7 + ph + i) + pump + bob) * (1 - 0.6 * s.hk) + sd * 0.05 * s.hk + Math.sin(t * 3 + i) * 0.12 * s.hk;
        g.rotation.x = -0.25 * s.hk;
      });
      // antennae on springs (kicked by bump / pose, and the hops)
      for (let i = 0; i < 2; i++) {
        const kick = (hop > 0.02 ? Math.cos(t * 8.5 + ph) * 0.6 : 0) * dt * 60 * 0.02;
        s.av[i] += (-s.ar[i] * 140 - s.av[i] * 7) * h1 + kick;
        s.ar[i] = clamp(s.ar[i] + s.av[i] * h1, -0.6, 0.6);
        ants[i].rotation.z = -(i ? 1 : -1) * ANT.tilt + s.ar[i];
      }
      // blink now and then; happy squint while cheering
      s.blink -= dt;
      if (s.blink < 0) { s.bl = 0.14; s.blink = 2.5 + Math.random() * 3.5; }
      s.bl = Math.max(0, s.bl - dt);
      const lid = s.bl > 0 ? 0.12 : 1;
      eyes.forEach(e => { e.scale.y = 1.2 * Math.min(lid, 1 - 0.55 * s.ck); });
      // the claw's spotlight: a little glow on its colour
      const lk = Math.min(1, s.lit);
      for (const m of lits) { m.emissive.copy(m.color); m.emissiveIntensity = 0.22 * lk; }   // (each part its own colour)
      // the contact shadow stays on the seat (fades out at once when lifted, as the friends')
      s.sh = (s.sh == null ? 1 : s.sh) + ((s.held ? 0 : 1) - (s.sh == null ? 1 : s.sh)) * Math.min(1, dt * (s.held ? 14 : 4));
      P.blob.material.opacity = s.held ? Math.min(s.sh, Math.max(0, 1 - s.hk * 6)) : Math.max(0, Math.min(s.sh, 1 - s.hk * 1.6));
      P.blob.visible = P.blob.material.opacity > 0.01;
      const cast = !s.held && s.hk < 0.05;
      if (cast !== P._cast) { P._cast = cast; for (const m of meshes) if (m.material !== mGlow && m !== scr) m.castShadow = cast; }
      // always face the camera (a slow idle turn either way so its volume shows)
      const cam = window.Stage && Stage.camera;
      if (cam && P.faceCam) {
        P.face.getWorldPosition(tmp);
        const want = Math.atan2(cam.position.x - tmp.x, cam.position.z - tmp.z);
        P.seat.getWorldQuaternion(tmpQ); tmpE.setFromQuaternion(tmpQ, 'YXZ');
        const sway = 0.2 * (Math.sin(t * 0.8 + ph) * sit + Math.sin(t * 2.1 + ph) * 0.35 * s.hk);
        P.face.rotation.y = want - tmpE.y + sway;
      }
    };
    return P;
  }

  window.Robot = { build, COLORS, RS };
})();
