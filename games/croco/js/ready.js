/* With-Ready (Poly Phonics pre-school, 7 weeks from 2027-01-11) — the rounds PIVOT asked for in
 * "체험수업_G-Learning_수정요청_261229.xlsx" (sheet Croco Phonics, 2026-12-29).
 * The app opens games/croco/?week=W&day=D&lesson=W. A week/day listed here plays its 8 rounds; any other plays as before.
 * Each round = [the answer — the trap word on the top card, 5 others]. The order here is not the order on the teeth:
 * game.js shuffles the six over the six working teeth every round, never a word on the tooth it had the round before.
 * Pictures and voices for the words: tools/build_ready.py (→ js/ready-words.js, assets/cards, assets/voice). */
window.CROCO_READY = {
  // Week 1 Day 5 (Aa Bb Cc Dd)
  w1d5: [
    ['apple', 'dad', 'door', 'cake', 'candy', 'boy'],
    ['ball', 'dad', 'cake', 'candy', 'ax', 'alligator'],
    ['cat', 'dad', 'door', 'bat', 'boy', 'alligator'],
    ['dog', 'cake', 'candy', 'bat', 'ax', 'alligator'],
    ['car', 'dad', 'door', 'bat', 'boy', 'ax'],
    ['bear', 'door', 'cake', 'candy', 'ax', 'alligator'],
    ['ant', 'dad', 'door', 'cake', 'bat', 'boy'],
    ['doll', 'candy', 'bat', 'boy', 'ax', 'alligator'],
  ],
  // Week 2 Day 5 (Ee Ff Gg Hh)
  w2d5: [
    ['egg', 'horse', 'gate', 'guitar', 'fan', 'flower'],
    ['fish', 'hen', 'horse', 'gate', 'guitar', 'eggplant'],
    ['girl', 'hen', 'horse', 'fan', 'elf', 'eggplant'],
    ['hat', 'gate', 'fan', 'flower', 'elf', 'eggplant'],
    ['goat', 'hen', 'fan', 'flower', 'elf', 'eggplant'],
    ['frog', 'hen', 'horse', 'guitar', 'elf', 'eggplant'],
    ['elephant', 'hen', 'horse', 'gate', 'guitar', 'flower'],
    ['house', 'gate', 'guitar', 'fan', 'flower', 'elf'],
  ],
};
