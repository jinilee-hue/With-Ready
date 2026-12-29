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
  ['Phonics Puzzle', 'Toy Catch', 'Eye Catch'],       // W2  Puzzle E F · Toy Catch G H · Eye Catch E–H
  ['Toy Catch', 'Croco Phonics'],                     // W3  Toy Catch I J · Croco I–L
  ['Phonics Puzzle', 'Eye Catch'],                    // W4  Puzzle O P · Eye Catch M–P
  ['Phonics Puzzle', 'Toy Catch', 'Croco Phonics'],   // W5  Puzzle Q R · Toy Catch S T · Croco Q–T
  ['Toy Catch', 'Eye Catch'],                         // W6  Toy Catch U V · Eye Catch U–X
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
const weeks = Array.from({ length: N }, (_, w) => {
  const from = day(START, w * 7), to = day(START, w * 7 + 4);
  const L = parts.letter[w].map(x => x.name);
  return { n: w + 1, from: iso(from), label: `${md(from)} – ${md(to)}`, open: md(from), letters: L,
    items: [...parts.chant[w], ...parts.abc[w], ...parts.letter[w], ...parts.game[w]] };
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
console.log(weeks.map(w => `W${w.n} ${w.label} ${w.letters.join(' ')} · ` + ['chant', 'abc', 'letter', 'game'].map(c => c + ' ' + w.items.filter(i => i.cat === c).length).join(', ')).join('\n'));
console.log('thumbs copied:', thumbs.size);
