"""With Ready days (PIVOT's manuscript 체험수업_G-Learning_문제원고_261230, weeks 1–7): the puzzle pictures each curriculum day
plays, on the 2x2 level only — two pictures a day, four on the week-7 review days. The days are in ../days.js — the one table
the three games share; the app opens a day as games/play.html?week=W&day=D, which opens this game as ?week=W&day=D&lesson=W.
A row with "game": "puzzle" plays its words in this order (js/ready.js hands the game its rows); a review row has sounds =
{word: sound} instead of one sound, again = the words of Play Again, pick = how many of them a play draws; any other
week/day plays the FPR K lessons as before.

To add a day: add its row to ../days.js. A word the lesson packs already give the puzzle (js/words.js) needs nothing more; a
new word needs its row in NEW (Korean, its expected sounds for the judge, the background it stands in) and SPOT (where it
stands). Its picture + recording are looked up by find(): the FP.K lesson packs, then 공통자료/constella-words, then
공통자료/constella-words/_pending (temporary word cards / TTS until the multimodal team's files come — put the real file in
constella-words and run this again). A new sound gets its letter-sound clip from Constella's 음가 recordings (sound_file).
Run:
  U2NET_HOME=~/.cache/rembg uv run --with "rembg[cpu]" --with pillow --with numpy --with scipy python tools/build_ready.py
-> assets/scenes/<w>.jpg + assets/pics/<w>.webp (the scene, like tools/build_scenes.py + build_pics.py), assets/voice/
   w_<w>.mp3 / s_<x>.mp3 (trimmed and levelled like tools/build_voice.py), js/ready.js (words + clips; the days from the table).
   Picture and clip names carry ?v=<content hash>, so a replaced file is not served stale from the Pages cache.
Pictures and recordings come from Constella only; a background is one of the existing Figma AI scene backgrounds of the
Phonics-Puzzle repo (design/work/scene_bg, read only) — nothing generated.
"""
import hashlib, json, pathlib, subprocess, sys
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
PHONICS = pathlib.Path.home() / 'Documents/Jini/2026/Phonics'
SHARED = PHONICS / '공통자료'
BG = PHONICS / 'Phonics-Puzzle/design/work/scene_bg'

# the puzzle's rows of ../days.js (the table the three games share)
TABLE = json.loads((ROOT.parent / 'days.js').read_text(encoding='utf-8').split('window.WR_DAYS =', 1)[1].rsplit(';', 1)[0])
DAYS = {tuple(map(int, k.split('-'))): r for k, r in TABLE.items() if r['game'] == 'puzzle'}


def sound_of(r, w):
    return (r.get('sounds') or {}).get(w) or r['sound']


def find(w, ext):
    """a word's picture (png) / recording (mp3): the FP.K lesson packs, then constella-words, then its _pending stand-in"""
    for f in [*sorted(SHARED.glob(f'FP.K.*-lesson-pack/words/{w}.{ext}')), SHARED / f'constella-words/{w}.{ext}',
              SHARED / f'constella-words/_pending/{w}.{ext}']:
        if f.exists():
            return f
    sys.exit(f'{w}.{ext}: not in the lesson packs nor 공통자료/constella-words(/_pending)')


# words the puzzle doesn't have yet: Korean, expected sounds (ARPABET, the judge), background scene (scene_bg/<bg>.png)
NEW = {
    'egg': ('달걀', ['eh', 'g'], 'toast'),
    'elephant': ('코끼리', ['eh', 'l', 'ah', 'f', 'ah', 'n', 't'], 'tiger'),
    'frog': ('개구리', ['f', 'r', 'aa', 'g'], 'duck'),
    # weeks 4, 5, 7 (manuscript 2026-12-30)
    'octopus': ('문어', ['aa', 'k', 't', 'ah', 'p', 'ah', 's'], 'fin'),
    'ostrich': ('타조', ['aa', 's', 't', 'r', 'ih', 'ch'], 'big'),
    'pig': ('돼지', ['p', 'ih', 'g'], 'turkey'),
    'panda': ('판다', ['p', 'ae', 'n', 'd', 'ah'], 'tiger'),
    'queen': ('여왕', ['k', 'w', 'iy', 'n'], 'lip'),
    'quilt': ('누비이불', ['k', 'w', 'ih', 'l', 't'], 'nap'),
    'rabbit': ('토끼', ['r', 'ae', 'b', 'ih', 't'], 'dig'),
    'robot': ('로봇', ['r', 'ow', 'b', 'aa', 't'], 'toy'),
    'goat': ('염소', ['g', 'ow', 't'], 'cow'),
    'igloo': ('이글루', ['ih', 'g', 'l', 'uw'], 'see'),
    'bear': ('곰', ['b', 'eh', 'r'], 'nut'),
    'king': ('왕', ['k', 'ih', 'ng'], 'table'),
    'lion': ('사자', ['l', 'ay', 'ah', 'n'], 'big'),
    'snake': ('뱀', ['s', 'n', 'ey', 'k'], 'foot'),
    'fox': ('여우', ['f', 'aa', 'k', 's'], 'tent'),
    'tomato': ('토마토', ['t', 'ah', 'm', 'ey', 't', 'ow'], 'pot'),
    'umbrella': ('우산', ['ah', 'm', 'b', 'r', 'eh', 'l', 'ah'], 'hat'),
    'wolf': ('늑대', ['w', 'uh', 'l', 'f'], 'ax'),
    'zebra': ('얼룩말', ['z', 'iy', 'b', 'r', 'ah'], 'big'),
    'yogurt': ('요거트', ['y', 'ow', 'g', 'er', 't'], 'cut'),
}
# a letter sound js/voice.js doesn't have: Constella's approved 음가 recording (the Phonics Island copy)
UMGA = PHONICS / 'Phonics_island/fpr_assets/audio/음가'


def sound_file(x):
    name = 's-short ' + x if x in 'aeiou' else 's-hard c' if x == 'c' else 's-s1' if x == 's' else 's-' + x
    return UMGA / f'{name}.mp3'


# where each new picture stands in its background (frame px: middle x, ground line, height, width — build_scenes SPOT;
# ground None = it floats, its middle at the 5th value)
SPOT = {'egg': (600, 870, .52, .46), 'elephant': (600, 900, .66, .72), 'frog': (600, 900, .5, .6),
        'queen': (600, 900, .72, .7), 'king': (600, 900, .7, .7)}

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
voiced = set(json.loads((ROOT / 'js/voice.js').read_text(encoding='utf-8').split('=', 1)[1].rstrip().rstrip(';'))['clips'])
sounds = set()
for (wk, d), r in DAYS.items():
    for w in r['words'] + r.get('again', []):
        assert w in known or w in NEW, f'W{wk} D{d}: {w} has no picture yet — add it to NEW'
        sounds.add(sound_of(r, w))


def tag(f):
    return hashlib.md5(f.read_bytes()).hexdigest()[:8]


words, clips, pending = [], {}, []
for w, (ko, ph, bg) in NEW.items():
    png, mp3 = find(w, 'png'), find(w, 'mp3')
    pending += [f.name for f in (png, mp3) if f.parent.name == '_pending']
    scene = bs.compose(bs.cover(Image.open(BG / f'{bg}.png').convert('RGB')), png, w)
    scene.save(ROOT / f'assets/scenes/{w}.jpg', quality=95, optimize=True)
    scene.save(ROOT / f'assets/pics/{w}.webp', quality=88, method=6)
    words.append({'w': w, 'ko': ko, 'ph': ph, 'img': f'assets/pics/{w}.webp?v={tag(ROOT / f"assets/pics/{w}.webp")}'})
    c = trim(mp3, ROOT / f'assets/voice/w_{w}.mp3')
    c[0] += '?v=' + tag(ROOT / f'assets/voice/w_{w}.mp3')
    clips[f'w:{w}'] = c
    print(w, 'on', bg, '·', png.parent.name, mp3.parent.name)
for x in sorted(sounds):
    if f's:{x}' in voiced:
        continue
    clips[f's:{x}'] = trim(sound_file(x), ROOT / f'assets/voice/s_{x}.mp3')
    print('sound', x, '<-', sound_file(x).name)
out = {'words': words, 'clips': clips}
(ROOT / 'js/ready.js').write_text(
    '/* generated by tools/build_ready.py — do not edit (the days are in ../days.js, the table the three games share) */\n'
    'window.PP_READY = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n'
    '// the days: the puzzle\'s rows of ../days.js, by "week-day" (game.js reads PP_READY.days)\n'
    'window.PP_READY.days = Object.fromEntries(Object.entries(window.WR_DAYS || {}).filter(([, r]) => r.game === \'puzzle\'));\n'
    '// the new words\' clips join the voice table (fetched from assets/voice/ when played)\n'
    'if (window.PP_VOICE) Object.assign(window.PP_VOICE.clips, window.PP_READY.clips);\n', encoding='utf-8')
print('days (../days.js):', ', '.join(f'{w}-{d}' for w, d in DAYS))
print('temporary (_pending):', ', '.join(pending) or '-')
