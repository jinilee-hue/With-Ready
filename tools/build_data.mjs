// Builds js/data.js (the 7-week schedule) from With Family's Constella catalog (../With-Family/js/plan.js) and copies the
// thumbnails it uses into assets/thumbs. Run from the With-Ready folder:  node tools/build_data.mjs
// Schedule (draft, 2026-12-22 — the user hasn't fixed which item goes in which week yet):
//   7 weeks from Mon 2027-01-11 (Mon–Fri weeks). Each list is cut into 7 nearly equal parts in order, extras to the early weeks.
//   Letter Song = Phonics Letter Sound Chant (A type) a→z · Alphabet Song = 'Alphabet Song' + 'Dance with ABC' songs (no Live xmas)
//   Chant = the Star Jelly / Puzzle / Word Family / In Context chants · G-Learning = the user's own games only (the Constella
//   G-Learning shelf is out, user 2026-12-22) — since 2026-12-29 four of them on the curriculum's days, see below
import { PLAN } from '../../With-Family/js/plan.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const HERE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WF = path.resolve(HERE, '../With-Family');
const C = PLAN.catalog;
const N = 7, START = '2027-01-11';

const split = list => { const out = [], base = Math.floor(list.length / N), extra = list.length % N; let k = 0;
  for (let w = 0; w < N; w++) { const n = base + (w < extra ? 1 : 0); out.push(list.slice(k, k + n)); k += n; } return out; };
const thumbs = new Set();
const item = (cat, x, name, sub, url) => { thumbs.add(x.thumb); return { cat, name, sub, url: url || x.url, thumb: x.thumb.replace('assets/thumbs/', '') }; };

// Letter Song: a-apple → { name: 'Aa', sub: 'apple' }
const letters = C.letterChants.map(x => { const [l, w] = x.label.split('-'); return item('letter', x, l.toUpperCase() + l, w); });
// Alphabet Song
const abc = C.songs.filter(x => x.group === 'Alphabet Song').map(x => item('abc', x, x.label, 'Alphabet Song'));
const dance = C.songs.filter(x => x.group === 'Dance with ABC' && !/xmas/i.test(x.label)).map(x => item('abc', x, x.label, 'Dance with ABC'));
// Chant: friendly names (two Star Jelly sets: Lesson 1 and Lesson 3 / Ss)
const chantName = x => {
  let m;
  if ((m = x.label.match(/^Lesson 1 · Stage (\d)/))) return ['Star Jelly ' + m[1], 'Star Jelly Chant'];
  if ((m = x.label.match(/Star Jelly Stage(\d)/))) return ['Star Jelly Ss ' + m[1], 'Star Jelly Chant'];
  if ((m = x.label.match(/Star Jelly All (\d)/))) return ['Star Jelly All ' + m[1], 'Star Jelly Chant'];
  if ((m = x.label.match(/Puzzle Stage(\d)/))) return ['Puzzle Chant ' + m[1], 'Chant'];
  if ((m = x.label.match(/Word Family \(am\) Type(\d)/))) return ['Word Family am ' + m[1], 'Chant'];
  if ((m = x.label.match(/In Context · (\w+)/))) return ['Ss Chant ' + m[1], 'Chant'];
  return [x.label, 'Chant'];
};
const chantOrder = x => /^Lesson 1/.test(x.label) ? 0 : /Star Jelly Stage/.test(x.label) ? 1 : /Star Jelly All/.test(x.label) ? 2 : /Puzzle/.test(x.label) ? 3 : /Word Family/.test(x.label) ? 4 : 5;
const chants = [...C.chants].sort((a, b) => chantOrder(a) - chantOrder(b)).map(x => { const [n, s] = chantName(x); return item('chant', x, n, s); });
// G-Learning (user 2026-12-29): only 4 games, played from With-Ready's own copies in games/ (copied from the game repos — see
// games/README.md) and placed as the curriculum deck says ("Poly Phonics_Curriculum.pptx" slide 11: Day 1–2 · Day 3–4 · Day 5;
// Picture Reveal and Picture Match there are not ours). ?week=N keeps each week's card its own (done/stamp go by url);
// the lesson games also get ?lesson=N as before.
const GAMES = { 'Phonics Puzzle': 'puzzle', 'Croco Phonics': 'croco', 'Toy Catch': 'toy-catch', 'Eye Catch': 'eye-catch' };
const LESSON = new Set(['Phonics Puzzle', 'Croco Phonics', 'Eye Catch']);
const PLAY = [                                        // each week's games in day order
  ['Phonics Puzzle', 'Croco Phonics'],                // W1  Puzzle C D · Croco A–D
  ['Phonics Puzzle', 'Toy Catch', 'Croco Phonics'],   // W2  Puzzle E F · Toy Catch G H · Croco E–H (xlsx 12-29: Day 5 = Croco, not Eye Catch)
  ['Toy Catch', 'Croco Phonics'],                     // W3  Toy Catch I J · Croco I–L
  ['Phonics Puzzle', 'Croco Phonics'],                // W4  Puzzle O P · Croco M–P (manuscript 12-30: Day 5 = Croco)
  ['Phonics Puzzle', 'Toy Catch', 'Croco Phonics'],   // W5  Puzzle Q R · Toy Catch S T · Croco Q–T
  ['Toy Catch', 'Croco Phonics'],                     // W6  Toy Catch U V · Croco U–X (manuscript 12-30)
  ['Phonics Puzzle', 'Croco Phonics'],                // W7  Puzzle A–M, N–Z · Croco A–Z
];
const game = (name, w) => item('game', C.games.find(g => g.label === name), name, 'POLY Game',
  `games/${GAMES[name]}/?week=${w}` + (LESSON.has(name) ? `&lesson=${w}` : ''));
const polyGames = PLAY.map((list, w) => list.map(name => game(name, w + 1)));

// the week's letters = the curriculum's (deck slide 8, user 2026-12-29): four a week, W7 only Yy Zz (then the A–Z review)
const LETTER_WEEKS = [4, 4, 4, 4, 4, 4, 2];
const cut = (list, sizes) => { let k = 0; return sizes.map(n => list.slice(k, k += n)); };
const parts = { letter: cut(letters, LETTER_WEEKS), abc: split(abc).map((a, w) => [...a, ...split(dance)[w]]), chant: split(chants), game: polyGames };
const day = (d, n) => { const t = new Date(d + 'T00:00:00'); t.setDate(t.getDate() + n); return t; };
const md = t => `${t.getMonth() + 1}.${t.getDate()}`;   // 1.11 (user 2026-12-29: 1/11 → 1.11)
const iso = t => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;   // local date (toISOString would shift a day in KST)
// ---- 주차별 = the curriculum's days (deck slides 6–11, user 2026-12-29: "교안에 있는대로 데이별로 순서대로 … 자리만 잡아줘").
// Day 1–4 (one letter a day): Alphabet Song → Letter Chant → picture game → Quick Review. Day 5 (Family Day): the week's four
// Letter Chants in a row → the family game → Quick Review. W7: Day 1–2 Yy Zz, Day 3 Aa~Mm and Day 4 Nn~Zz chant runs + Puzzle,
// Day 5 Alphabet Song + a Letter Chant of your choice + Croco (A~Z). What isn't made yet holds its place as a "soon" card
// (content comes later): New Letter Chant (even weeks), Picture Reveal, Quick Review (Picture Match), the chant runs.
// Alphabet Song: version 1 Space in odd weeks, version 2 Train in even weeks (slide 7). Letter Chant version 1 = the A-type
// letter chants (odd weeks), version 2 = New Letter Chant (even weeks, to be made).
const song = l => { const x = C.songs.find(s => s.group === 'Alphabet Song' && s.label === l); return item('abc', x, x.label, 'Alphabet Song'); };
const AS = { 1: song('Space'), 2: song('Train') };
const soon = (cat, name, sub) => ({ cat, name, sub, soon: true });
const chant = (L, w) => w % 2 ? letters.find(x => x.name === L) : soon('letter', L, 'New Letter Chant');
const REVEAL = () => soon('game', 'Picture Reveal', 'Picture Game');
// what PIVOT has delivered so far (user 2026-12-30, from the mail): one self-contained page a day, in games/picture-*/w<w>d<d>.html.
// They have no exit of their own, so the player keeps its bar (bar: 1). Thumbnails: assets/img/thumbs-wr (not the catalog's).
const DELIVERED = {
  'reveal:1:1': { cat: 'game', name: 'Picture Reveal', sub: 'Picture Game', url: 'games/picture-reveal/w1d1.html', thumb: '../img/thumbs-wr/pr-title.webp', bar: 1 },
  'review:1:1': { cat: 'game', name: 'Picture Match', sub: 'Quick Review', url: 'games/picture-match/w1d1.html', thumb: '../img/thumbs-wr/pm-title.webp', bar: 1 },
};
const REVIEW = () => soon('review', 'Quick Review', 'Picture Match');   // that day's words (Day 5: the week's)
// the one game page (2026-12-30, "한 개 html 페이지로"): a day in games/days.js — the table the three games share — opens as
// games/play.html?week=W&day=D (play.html opens the row's game with its words); a day not in it keeps the game's own url
const DAYS = (() => { const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(HERE, 'games/days.js'), 'utf8'), ctx); return ctx.window.WR_DAYS; })();
const dayGame = (name, w, d) => {                                                                     // that day's game
  const row = DAYS[`${w}-${d}`];
  if (row && row.game !== GAMES[name]) throw new Error(`games/days.js ${w}-${d} plays ${row.game}, the curriculum ${name}`);
  return item('game', C.games.find(g => g.label === name), name, 'POLY Game',
    row ? `games/play.html?week=${w}&day=${d}` : `games/${GAMES[name]}/?week=${w}&day=${d}` + (LESSON.has(name) ? `&lesson=${w}` : ''));
};
const DAY_GAMES = [            // slide 11: [Day 1–2, Day 3–4, Day 5]; null = Picture Reveal (not ours)
  [null, 'Phonics Puzzle', 'Croco Phonics'],
  ['Phonics Puzzle', 'Toy Catch', 'Croco Phonics'],   // W2 Day 5 = Croco (user 2026-12-29, PIVOT's request sheet)
  ['Toy Catch', null, 'Croco Phonics'],
  [null, 'Phonics Puzzle', 'Croco Phonics'],          // W4/W6 Day 5 = Croco (PIVOT's manuscript 12-30)
  ['Phonics Puzzle', 'Toy Catch', 'Croco Phonics'],
  ['Toy Catch', null, 'Croco Phonics'],
  [null, 'Phonics Puzzle', 'Croco Phonics'],
];
const planWeek = (w, L) => {   // w 1-7, L = the week's letters ['Aa', …]
  const g = d => { const name = DAY_GAMES[w - 1][d <= 2 ? 0 : d <= 4 ? 1 : 2]; return name ? dayGame(name, w, d) : DELIVERED[`reveal:${w}:${d}`] || REVEAL(); };
  const qr = d => DELIVERED[`review:${w}:${d}`] || REVIEW();
  const as = AS[w % 2 ? 1 : 2], days = [];
  if (w < 7) {
    L.forEach((l, i) => days.push({ d: i + 1, letter: l, items: [as, chant(l, w), g(i + 1), qr(i + 1)] }));
    days.push({ d: 5, letter: null, title: `${L[0]}~${L.at(-1)}`, family: true, items: [soon('letter', `${L[0]}~${L.at(-1)}`, 'Letter Chant 4곡 이어 보기'), g(5), qr(5)] });
  } else {
    L.forEach((l, i) => days.push({ d: i + 1, letter: l, items: [as, chant(l, w), g(i + 1), REVIEW()] }));
    days.push({ d: 3, letter: null, title: 'Aa~Mm', items: [as, soon('letter', 'Aa~Mm', 'Letter Chant 이어 보기'), g(3), REVIEW('Aa~Mm 단어')] });
    days.push({ d: 4, letter: null, title: 'Nn~Zz', items: [as, soon('letter', 'Nn~Zz', 'Letter Chant 이어 보기'), g(4), REVIEW('Nn~Zz 단어')] });
    days.push({ d: 5, letter: null, title: 'Aa~Zz', family: true, items: [as, soon('letter', '골라 보기', '좋아하는 Letter Chant'), g(5), REVIEW()] });
  }
  return days;
};

const weeks = Array.from({ length: N }, (_, w) => {
  const from = day(START, w * 7), to = day(START, w * 7 + 4);
  const L = parts.letter[w].map(x => x.name);
  // the week opens all at once (no days in the UI — user 2026-12-29: "요일별로 오픈 … 아니라 … 콘텐츠 순서만"): its cards day by day
  // exactly as the deck's table (slide 6) — every day its song, chant, game and Quick Review, the same song again each day
  // (user picked "매일 넣기"); Day 5 = the four chants as one "이어 보기" place, the family game, Quick Review
  const plan = planWeek(w + 1, L).flatMap(x => x.items.map(it => ({ ...it, day: x.d })));   // day = its Day tab (user 2026-12-30: Day 1–5 tabs)
  return { n: w + 1, from: iso(from), label: `${md(from)} – ${md(to)}`, open: md(from), letters: L,
    items: [...parts.chant[w], ...parts.abc[w], ...parts.letter[w], ...parts.game[w]],   // 메뉴별's lists (unchanged)
    plan };                                                                              // 주차별: the curriculum's order
});

const out = `/* generated by tools/build_data.mjs from With Family's Constella catalog — do not edit by hand; change the script and run it again */
window.WR_DATA = ${JSON.stringify({ start: START, weeks }, null, 1)};
`;
fs.writeFileSync(path.join(HERE, 'js/data.js'), out);
fs.mkdirSync(path.join(HERE, 'assets/thumbs'), { recursive: true });
for (const t of thumbs) fs.copyFileSync(path.join(WF, t), path.join(HERE, t));
const keep = new Set([...thumbs].map(t => path.basename(t)));   // drop thumbnails no item uses any more
const gone = fs.readdirSync(path.join(HERE, 'assets/thumbs')).filter(f => !keep.has(f));
gone.forEach(f => fs.unlinkSync(path.join(HERE, 'assets/thumbs', f)));
if (gone.length) console.log('thumbs removed:', gone.length);
console.log(weeks.map(w => `W${w.n} ${w.letters.join(' ')} · ` + w.plan.map(i => (i.soon ? '·' : '') + i.name).join(' > ')).join('\n'));
console.log('thumbs copied:', thumbs.size);
