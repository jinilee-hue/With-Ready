/* Phonics Ready — what each curriculum day plays: ONE table for the three games (Phonics Puzzle, Croco Phonics, Toy Catch).
 * The app opens every game day as games/play.html?week=W&day=D; play.html reads this table and opens the row's game,
 * and the game reads its words from the same row (each game's js/ready.js). A week/day not in the table has no game here.
 * Words = PIVOT's manuscript (체험수업_G-Learning_문제원고_261230.xlsx, weeks 1–7). Days of Picture Reveal / Picture Match
 * are PIVOT's own pages and not in this table.
 *
 * Keys "week-day". Rows (JSON: double quotes, no comments inside, no comma after the last row):
 *   puzzle     letters (not shown), sound (chanted before each word: /k/ /k/ cat), words = the day's pictures in order (2, or 4
 *              on the week-7 review days); review days: sounds = {word: sound} instead of sound, again = the words of the
 *              next play (Play Again), pick = how many of again to draw at random each time (default all)
 *   croco      rounds = 8 × [the answer (the trap word on the top card), 5 other words]; again = another 8 rounds for Play
 *              Again (week 7: "처음과 다른 음가"), plays alternate rounds / again. Card places are shuffled every round.
 *   toy-catch  rounds = 2 × {sound, front: [left, right], back, answer} — 3 robot toys a question. The answer's place moves
 *              round to round (front left / front right / back, never the same place twice in a row).
 * A word every game already has needs nothing more. A new word needs its picture + voice: run that game's
 * tools/build_ready.py (it reads this table; Constella pictures and recordings only).
 */
window.WR_DAYS = {
 "1-3": {"game": "puzzle", "letters": "Cc", "sound": "c", "words": ["cat", "car"]},
 "1-4": {"game": "puzzle", "letters": "Dd", "sound": "d", "words": ["dog", "doll"]},
 "1-5": {"game": "croco", "rounds": [
   ["apple", "doll", "bear", "dog", "ball", "car"],
   ["ball", "car", "ant", "cat", "apple", "dog"],
   ["ant", "doll", "bear", "cat", "dog", "ball"],
   ["car", "bear", "doll", "ball", "dog", "apple"],
   ["doll", "car", "bear", "apple", "cat", "ant"],
   ["bear", "car", "doll", "ant", "cat", "apple"],
   ["cat", "ball", "dog", "bear", "ant", "doll"],
   ["dog", "cat", "ball", "apple", "car", "ant"]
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
   ["girl", "house", "frog", "egg", "hat", "elephant"],
   ["frog", "elephant", "house", "egg", "hat", "girl"],
   ["house", "goat", "frog", "egg", "fish", "girl"],
   ["elephant", "frog", "girl", "fish", "hat", "goat"],
   ["goat", "elephant", "hat", "egg", "house", "fish"],
   ["hat", "goat", "elephant", "frog", "girl", "fish"],
   ["egg", "fish", "girl", "frog", "goat", "house"],
   ["fish", "egg", "house", "elephant", "goat", "hat"]
 ]},
 "3-1": {"game": "toy-catch", "rounds": [
   {"sound": "i", "front": ["igloo", "house"], "back": "girl", "answer": "igloo"},
   {"sound": "i", "front": ["hat", "goat"], "back": "insect", "answer": "insect"}
 ]},
 "3-2": {"game": "toy-catch", "rounds": [
   {"sound": "j", "front": ["igloo", "jam"], "back": "bear", "answer": "jam"},
   {"sound": "j", "front": ["juice", "dog"], "back": "frog", "answer": "juice"}
 ]},
 "3-5": {"game": "croco", "rounds": [
   ["key", "juice", "lion", "insect", "lemon", "igloo"],
   ["igloo", "juice", "lion", "king", "jam", "key"],
   ["jam", "king", "lion", "insect", "lemon", "igloo"],
   ["lion", "jam", "igloo", "king", "juice", "key"],
   ["juice", "igloo", "lion", "key", "insect", "lemon"],
   ["lemon", "juice", "insect", "king", "jam", "key"],
   ["insect", "key", "lemon", "juice", "king", "jam"],
   ["king", "lion", "igloo", "jam", "insect", "lemon"]
 ]},
 "4-3": {"game": "puzzle", "letters": "Oo", "sound": "o", "words": ["octopus", "ostrich"]},
 "4-4": {"game": "puzzle", "letters": "Pp", "sound": "p", "words": ["pig", "panda"]},
 "4-5": {"game": "croco", "rounds": [
   ["octopus", "nest", "moon", "panda", "milk", "nose"],
   ["moon", "panda", "ostrich", "pig", "octopus", "nest"],
   ["ostrich", "moon", "nest", "pig", "milk", "nose"],
   ["nose", "milk", "octopus", "pig", "ostrich", "panda"],
   ["pig", "nest", "moon", "ostrich", "nose", "milk"],
   ["milk", "nose", "octopus", "pig", "ostrich", "panda"],
   ["panda", "milk", "octopus", "nest", "moon", "nose"],
   ["nest", "ostrich", "pig", "moon", "octopus", "panda"]
 ]},
 "5-1": {"game": "puzzle", "letters": "Qq", "sound": "q", "words": ["queen", "quilt"]},
 "5-2": {"game": "puzzle", "letters": "Rr", "sound": "r", "words": ["rabbit", "robot"]},
 "5-3": {"game": "toy-catch", "rounds": [
   {"sound": "s", "front": ["robot", "queen"], "back": "star", "answer": "star"},
   {"sound": "s", "front": ["rabbit", "snake"], "back": "quilt", "answer": "snake"}
 ]},
 "5-4": {"game": "toy-catch", "rounds": [
   {"sound": "t", "front": ["tiger", "octopus"], "back": "moon", "answer": "tiger"},
   {"sound": "t", "front": ["nest", "pig"], "back": "tomato", "answer": "tomato"}
 ]},
 "5-5": {"game": "croco", "rounds": [
   ["tomato", "star", "queen", "robot", "quilt", "rabbit"],
   ["queen", "snake", "rabbit", "tiger", "star", "tomato"],
   ["snake", "robot", "queen", "rabbit", "tiger", "quilt"],
   ["robot", "snake", "tiger", "quilt", "star", "tomato"],
   ["quilt", "tomato", "star", "tiger", "snake", "robot"],
   ["rabbit", "queen", "star", "tomato", "snake", "tiger"],
   ["star", "rabbit", "quilt", "robot", "queen", "tomato"],
   ["tiger", "robot", "queen", "rabbit", "snake", "quilt"]
 ]},
 "6-1": {"game": "toy-catch", "rounds": [
   {"sound": "u", "front": ["tiger", "umbrella"], "back": "snake", "answer": "umbrella"},
   {"sound": "u", "front": ["up", "tomato"], "back": "star", "answer": "up"}
 ]},
 "6-2": {"game": "toy-catch", "rounds": [
   {"sound": "v", "front": ["umbrella", "tomato"], "back": "van", "answer": "van"},
   {"sound": "v", "front": ["star", "violin"], "back": "milk", "answer": "violin"}
 ]},
 "6-5": {"game": "croco", "rounds": [
   ["violin", "fox", "wolf", "box", "umbrella", "window"],
   ["up", "fox", "window", "violin", "wolf", "box"],
   ["van", "fox", "up", "wolf", "box", "umbrella"],
   ["fox", "window", "violin", "up", "van", "umbrella"],
   ["window", "box", "umbrella", "van", "up", "fox"],
   ["umbrella", "violin", "window", "fox", "van", "wolf"],
   ["box", "window", "violin", "wolf", "van", "up"],
   ["wolf", "box", "van", "up", "violin", "umbrella"]
 ]},
 "7-3": {"game": "puzzle", "letters": "Aa~Mm", "words": ["ant", "goat", "hat", "igloo"], "again": ["bear", "jam", "king", "lion"], "sounds": {"ant": "a", "goat": "g", "hat": "h", "igloo": "i", "bear": "b", "jam": "j", "king": "k", "lion": "l"}},
 "7-4": {"game": "puzzle", "letters": "Nn~Zz", "words": ["milk", "snake", "van", "fox"], "again": ["nest", "tomato", "umbrella", "wolf", "zebra", "yogurt"], "pick": 4, "sounds": {"milk": "m", "snake": "s", "van": "v", "fox": "f", "nest": "n", "tomato": "t", "umbrella": "u", "wolf": "w", "zebra": "z", "yogurt": "y"}},
 "7-5": {"game": "croco", "rounds": [
   ["pig", "yogurt", "juice", "hat", "robot", "cat"],
   ["zebra", "ball", "moon", "girl", "tiger", "window"],
   ["apple", "key", "nose", "yo-yo", "dog", "tomato"],
   ["umbrella", "queen", "lemon", "zoo", "bear", "fish"],
   ["lion", "ant", "window", "nest", "goat", "star"],
   ["yo-yo", "octopus", "frog", "rabbit", "house", "doll"],
   ["fish", "milk", "robot", "zebra", "king", "egg"],
   ["snake", "quilt", "elephant", "jam", "up", "panda"]
 ], "again": [
   ["moon", "egg", "lion", "car", "star", "pig"],
   ["goat", "ball", "nose", "igloo", "yogurt", "robot"],
   ["tiger", "umbrella", "fish", "nest", "king", "apple"],
   ["jam", "octopus", "rabbit", "house", "bear", "panda"],
   ["window", "ant", "frog", "lemon", "queen", "snake"],
   ["dog", "igloo", "violin", "milk", "elephant", "yo-yo"],
   ["key", "doll", "zebra", "panda", "insect", "van"],
   ["hat", "box", "juice", "up", "moon", "robot"]
 ]}
};
