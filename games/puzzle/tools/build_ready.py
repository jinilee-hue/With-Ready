"""With Ready days (2026-12-29, PIVOT's "체험수업 G-Learning 수정요청" workbook): the puzzle pictures each curriculum day
plays, on the 2x2 level only, two pictures a day. The days are in ../days.js — the one table the three games share
(2026-12-30); the app opens a day as games/play.html?week=W&day=D, which opens this game as ?week=W&day=D&lesson=W. A row
with "game": "puzzle" plays its words in this order (js/ready.js hands the game its rows); any other week/day plays the
FPR K lessons as before.

To add a day: add its row to ../days.js (letters, the sound chanted before the word, the words). A word the lesson packs
already give the puzzle (js/words.js) needs nothing more; a new word needs its row in NEW (Constella picture + recording,
the background it stands in, its expected sounds for the judge). A new sound needs its letter-sound clip in SOUNDS.
Then run this tool:
  U2NET_HOME=~/.cache/rembg uv run --with "rembg[cpu]" --with pillow --with numpy --with scipy python tools/build_ready.py
-> assets/scenes/<w>.jpg + assets/pics/<w>.webp (the scene, like tools/build_scenes.py + build_pics.py), assets/voice/
   w_<w>.mp3 / s_<x>.mp3 (trimmed and levelled like tools/build_voice.py), js/ready.js (words + clips; the days from the table).
Pictures and recordings come from Constella only (the FP.K lesson packs, 공통자료/constella-words); a background is one of
the existing Figma AI scene backgrounds of the Phonics-Puzzle repo (design/work/scene_bg, read only) — nothing generated.
"""
import json, pathlib, subprocess, sys
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
PHONICS = pathlib.Path.home() / 'Documents/Jini/2026/Phonics'
SHARED = PHONICS / '공통자료'
BG = PHONICS / 'Phonics-Puzzle/design/work/scene_bg'

# the puzzle's rows of ../days.js (the table the three games share): (week, day): (the letters, the sound, the words in order)
TABLE = json.loads((ROOT.parent / 'days.js').read_text(encoding='utf-8').split('window.WR_DAYS =', 1)[1].rsplit(';', 1)[0])
DAYS = {tuple(map(int, k.split('-'))): (r['letters'], r['sound'], r['words']) for k, r in TABLE.items() if r['game'] == 'puzzle'}
# words the puzzle doesn't have yet: Korean, expected sounds (ARPABET, the judge), picture, recording, background scene
NEW = {
    'egg': ('달걀', ['eh', 'g'], SHARED / 'FP.K.U1L1-lesson-pack/words/egg.png', SHARED / 'FP.K.U1L1-lesson-pack/words/egg.mp3', 'toast'),
    'elephant': ('코끼리', ['eh', 'l', 'ah', 'f', 'ah', 'n', 't'], SHARED / 'FP.K.U2L4-lesson-pack/words/elephant.png',
                 SHARED / 'FP.K.U2L4-lesson-pack/words/elephant.mp3', 'tiger'),
    'frog': ('개구리', ['f', 'r', 'aa', 'g'], SHARED / 'constella-words/frog.png', SHARED / 'constella-words/frog.mp3', 'duck'),
}
# letter sounds js/voice.js doesn't have: Constella's (the Phonics Island copy of its approved 음가 recordings)
SOUNDS = {'e': PHONICS / 'Phonics_island/fpr_assets/audio/음가/s-short e.mp3'}
# where each new picture stands in its background (frame px: middle x, ground line, height, width — build_scenes SPOT)
SPOT = {'egg': (600, 870, .52, .46), 'elephant': (600, 900, .66, .72), 'frog': (600, 900, .5, .6)}

sys.path.insert(0, str(ROOT / 'tools'))
import build_scenes as bs  # noqa: E402

bs.MATTES = pathlib.Path.home() / '.cache/phonics-puzzle/mattes'   # (not the original repo's cache)
bs.SPOT.update(SPOT)
SR = 24000
FR = int(SR * .01)
LEAD, TAIL = .10, .25


def decode(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def speech(x, floor_db):
    n = len(x) // FR
    rms = np.sqrt((x[:n * FR].reshape(n, FR) ** 2).mean(1) + 1e-12)
    return rms, np.nonzero(rms > rms.max() * 10 ** (floor_db / 20))[0]


def trim(raw, dst, target_db=-18, floor_db=-40):
    """tools/build_voice.py trim(): cut after the last voiced frame + TAIL, [start s, gain, dur s] for playback"""
    _, act = speech(decode(raw), floor_db)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-t', f'{(act[-1] + 1) * FR / SR + TAIL:.3f}',
                    '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', str(dst)], check=True)
    y = decode(dst)
    rms, act = speech(y, floor_db)
    voiced = rms[act[0]:act[-1] + 1]
    loud = np.sqrt((voiced[voiced > voiced.max() * .1] ** 2).mean())
    g = min(10 ** (target_db / 20) / loud, 10 ** (-1 / 20) / np.abs(y).max())
    start = max(0., act[0] * FR / SR - LEAD)
    return [dst.name, round(start, 3), round(float(g), 3), round(len(y) / SR - start, 3)]


have = json.loads((ROOT / 'js/words.js').read_text(encoding='utf-8').split('=', 1)[1].rstrip().rstrip(';'))
known = {w['w'] for L in have['lessons'] for w in L['words']}
for (wk, d), (_, _, ws) in DAYS.items():
    for w in ws:
        assert w in known or w in NEW, f'W{wk} D{d}: {w} has no picture yet — add it to NEW'
words, clips = [], {}
for w, (ko, ph, png, mp3, bg) in NEW.items():
    scene = bs.compose(bs.cover(Image.open(BG / f'{bg}.png').convert('RGB')), png, w)
    scene.save(ROOT / f'assets/scenes/{w}.jpg', quality=95, optimize=True)
    scene.save(ROOT / f'assets/pics/{w}.webp', quality=88, method=6)
    words.append({'w': w, 'ko': ko, 'ph': ph, 'img': f'assets/pics/{w}.webp'})
    clips[f'w:{w}'] = trim(mp3, ROOT / f'assets/voice/w_{w}.mp3')
    print(w, 'on', bg)
for s, mp3 in SOUNDS.items():
    clips[f's:{s}'] = trim(mp3, ROOT / f'assets/voice/s_{s}.mp3')
out = {'words': words, 'clips': clips}
(ROOT / 'js/ready.js').write_text(
    '/* generated by tools/build_ready.py — do not edit (the days are in ../days.js, the table the three games share) */\n'
    'window.PP_READY = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n'
    '// the days: the puzzle\'s rows of ../days.js, by "week-day" (game.js reads PP_READY.days)\n'
    'window.PP_READY.days = Object.fromEntries(Object.entries(window.WR_DAYS || {}).filter(([, r]) => r.game === \'puzzle\'));\n'
    '// the new words\' clips join the voice table (fetched from assets/voice/ when played)\n'
    'if (window.PP_VOICE) Object.assign(window.PP_VOICE.clips, window.PP_READY.clips);\n', encoding='utf-8')
print('days (../days.js):', ', '.join(f'{w}-{d}' for w, d in DAYS))
