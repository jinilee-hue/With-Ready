/* With-Ready (Poly Phonics pre-school, 7 weeks from 2027-01-11) — the rounds PIVOT asked for in
 * "체험수업_G-Learning_수정요청_261229.xlsx" (sheet Croco Phonics, 2026-12-29).
 * Since 2026-12-30 the rounds live in ../days.js, the one table the three games share (rows with "game": "croco"):
 * the app opens a day as games/play.html?week=W&day=D, which opens this game as ?week=W&day=D&lesson=W.
 * This file hands game.js those rows as before: CROCO_READY.w1d5 = the row "1-5"'s 8 rounds. A week/day without a row
 * plays as before (?week=W with no day: that week's Day 5 row). Each round = [the answer — the trap word on the top card, 5 others]; game.js shuffles the six over the
 * six working teeth every round. Pictures and voices for the words: tools/build_ready.py (→ js/ready-words.js, assets/cards,
 * assets/voice). */
window.CROCO_READY = Object.fromEntries(Object.entries(window.WR_DAYS || {}).filter(([, r]) => r.game === 'croco')
  .map(([k, r]) => ['w' + k.replace('-', 'd'), r.rounds]));
// a row's `again` (week 7): the Play Again set — game.js alternates rounds / again play by play
window.CROCO_READY_AGAIN = Object.fromEntries(Object.entries(window.WR_DAYS || {}).filter(([, r]) => r.game === 'croco' && r.again)
  .map(([k, r]) => ['w' + k.replace('-', 'd'), r.again]));
