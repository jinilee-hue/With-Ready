/* Phonics Ready — what each curriculum day plays: ONE table for the three games (Phonics Puzzle, Croco Phonics, Toy Catch).
 * The app opens every game day as games/play.html?week=W&day=D; play.html reads this table and opens the row's game,
 * and the game reads its words from the same row (each game's js/ready.js). A week/day not in the table has no game here.
 * Only days whose game AND words are in PIVOT's material (체험수업 G-Learning 수정요청 261229 · 체험_영상_261229.pptx):
 * weeks 3–7 are left out until their words come.
 *
 * Keys "week-day". Rows (JSON: double quotes, no comments inside, no comma after the last row):
 *   puzzle     letters (not shown), sound (chanted before each word: /k/ /k/ cat), words = the day's pictures in order (2)
 *   croco      rounds = 8 × [the answer (the trap word on the top card), 5 other words]
 *   toy-catch  rounds = 2 × {sound, front: [left, right], back, answer} — 3 robot toys a question
 * A word every game already has needs nothing more. A new word needs its picture + voice: run that game's
 * tools/build_ready.py (it reads this table; Constella pictures and recordings only).
 */
window.WR_DAYS = {
 "1-3": {"game": "puzzle", "letters": "Cc", "sound": "c", "words": ["cat", "car"]},
 "1-4": {"game": "puzzle", "letters": "Dd", "sound": "d", "words": ["dog", "doll"]},
 "1-5": {"game": "croco", "rounds": [
   ["apple", "dad", "door", "cake", "candy", "boy"],
   ["ball", "dad", "cake", "candy", "ax", "alligator"],
   ["cat", "dad", "door", "bat", "boy", "alligator"],
   ["dog", "cake", "candy", "bat", "ax", "alligator"],
   ["car", "dad", "door", "bat", "boy", "ax"],
   ["bear", "door", "cake", "candy", "ax", "alligator"],
   ["ant", "dad", "door", "cake", "bat", "boy"],
   ["doll", "candy", "bat", "boy", "ax", "alligator"]
 ]},
 "2-1": {"game": "puzzle", "letters": "Ee", "sound": "e", "words": ["egg", "elephant"]},
 "2-2": {"game": "puzzle", "letters": "Ff", "sound": "f", "words": ["fish", "frog"]},
 "2-3": {"game": "toy-catch", "rounds": [
   {"sound": "g", "front": ["girl", "egg"], "back": "fish", "answer": "girl"},
   {"sound": "g", "front": ["frog", "car"], "back": "goat", "answer": "goat"}
 ]},
 "2-4": {"game": "toy-catch", "rounds": [
   {"sound": "h", "front": ["girl", "hat"], "back": "elephant", "answer": "hat"},
   {"sound": "h", "front": ["house", "goat"], "back": "ball", "answer": "house"}
 ]},
 "2-5": {"game": "croco", "rounds": [
   ["egg", "horse", "gate", "guitar", "fan", "flower"],
   ["fish", "hen", "horse", "gate", "guitar", "eggplant"],
   ["girl", "hen", "horse", "fan", "elf", "eggplant"],
   ["hat", "gate", "fan", "flower", "elf", "eggplant"],
   ["goat", "hen", "fan", "flower", "elf", "eggplant"],
   ["frog", "hen", "horse", "guitar", "elf", "eggplant"],
   ["elephant", "hen", "horse", "gate", "guitar", "flower"],
   ["house", "gate", "guitar", "fan", "flower", "elf"]
 ]}
};
