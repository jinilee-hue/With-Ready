"""With-Ready (Poly Phonics pre-school) days for Toy Catch -> js/ready.js

PIVOT's request sheet "체험수업_G-Learning_수정요청_261229.xlsx", sheet Toy Catch (2026-12-29): on Week 2 Day 3-4 the
game plays 2 questions a day with 3 toys each (2 in front, 1 at the back), robot toys with a word picture on the belly
(js/robot.js), "Catch a toy that starts with /g/." The days are in ../days.js, the one table the three games share
(rows with "game": "toy-catch", 2026-12-30): the app opens a day as games/play.html?week=W&day=D, which opens this game as
?week=W&day=D; js/ready.js hands game.js that row (TOY_READY.days / .key as before), any other week/day plays as before.
This tool builds the pictures and voices every row's words need.

Pictures and voices come from Constella only:
  - picture / word voice: the FP.K lesson packs (공통자료/<tb>-lesson-pack/words/<w>.png|mp3), else
    공통자료/constella-words/<w>.png|mp3, else the temporary stand-in in 공통자료/constella-words/_pending/ (a white
    word card / a TTS take for the words Constella has no picture or recording of yet — igloo, insect, snake, tomato …;
    the multimodal team delivers the real ones). Put the real file in constella-words/ and run this again.
  - letter sounds: the Constella sound recordings Phonics Island keeps (Phonics_island/fpr_assets/audio/음가), for every
    sound a day's words start with (the day's own and the wrong answers' "It starts with /f/")
  - "Catch a toy that starts with" (+ Korean): the unified tutor voice (phonics-kit tutor_takes, read back with whisper),
    made once into assets/voice/t_findtoy.mp3 / k_findtoy.mp3 — kept, not rebuilt here

Run: ~/.local/bin/uv run --with pillow --with numpy python tools/build_ready.py
"""
import base64
import io
import json
import pathlib
import subprocess

import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
PH = ROOT.parents[2]                                    # ~/Documents/Jini/2026/Phonics
PACKS = PH / '공통자료'
CONSTELLA = PACKS / 'constella-words'
SOUNDS = PH / 'Phonics_island/fpr_assets/audio/음가'
VOICE = ROOT / 'assets/voice'

# the toy-catch rows of ../days.js: day = [question, question]; question = sound, the two front toys (left, right), the
# back toy, the answer
TABLE = json.loads((ROOT.parent / 'days.js').read_text(encoding='utf-8').split('window.WR_DAYS =', 1)[1].rsplit(';', 1)[0])
DAYS = {'w' + k.replace('-', 'd'): r['rounds'] for k, r in TABLE.items() if r['game'] == 'toy-catch'}
# the how-to demo's question (4th feedback 2026-12-31, Toy Catch 1: "가이드에서는 실제로 풀게 될 문제가 아닌, 동일한 유형의
# 대표 예시 문제를 … 음가는 A a, 그림은 ax, ball, cat"): the demo used to catch round 1's real answer, so a child who watched
# it saw the answer first. Front left, front right, back, as listed; the glove catches the answer.
DEMO = {'sound': 'a', 'front': ['ax', 'ball'], 'back': 'cat', 'answer': 'ax'}
# a letter -> its Constella sound file (car starts with a hard c = /k/; egg, elephant with a short e)
# weeks 3-7 (manuscript 12-30): short vowels i o u, s = s-s1 (음가_목록.csv: the FPR book's own /s/ take)
SOUND_FILE = {'a': 's-short a', 'g': 's-g', 'h': 's-h', 'e': 's-short e', 'b': 's-b', 'f': 's-f', 'c': 's-hard c', 'd': 's-d',
              'i': 's-short i', 'j': 's-j', 'm': 's-m', 'n': 's-n', 'o': 's-short o', 'p': 's-p', 'q': 's-q', 'r': 's-r',
              's': 's-s1', 't': 's-t', 'u': 's-short u', 'v': 's-v'}

SR = 24000
LEAD, TAIL = .10, .25
FR = int(SR * .01)


def decode(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def speech(x, floor_db=-50):
    n = len(x) // FR
    rms = np.sqrt((x[:n * FR].reshape(n, FR) ** 2).mean(1) + 1e-12)
    return rms, np.nonzero(rms > rms.max() * 10 ** (floor_db / 20))[0]


def trim(raw, dst, target_db=-18, floor_db=-40):
    """as tools/build_voice.py trim(): cut the tail after the speech, measure a gain to the target level and the start"""
    tmp = dst.with_suffix('.src.mp3')                   # (mono 24 kHz mp3 first: the cut below stream-copies)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame',
                    '-b:a', '64k', '-map_metadata', '-1', str(tmp)], check=True)
    _, act = speech(decode(tmp), floor_db)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-t', f'{(act[-1] + 1) * FR / SR + TAIL:.3f}',
                    '-c:a', 'copy', '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '0', str(dst)], check=True)
    tmp.unlink()
    y = decode(dst)
    rms, act = speech(y, floor_db)
    voiced = rms[act[0]:act[-1] + 1]
    loud = np.sqrt((voiced[voiced > voiced.max() * .1] ** 2).mean())
    g = min(10 ** (target_db / 20) / loud, 10 ** (-1 / 20) / np.abs(y).max())
    start = max(0., act[0] * FR / SR - LEAD)
    return round(start, 3), round(float(g), 3), round(len(y) / SR - start, 3)


def source(w, ext):
    for d in sorted(PACKS.glob('FP.K.*-lesson-pack')):
        f = d / 'words' / f'{w}.{ext}'
        if f.exists():
            return f
    for f in (CONSTELLA / f'{w}.{ext}', CONSTELLA / '_pending' / f'{w}.{ext}'):
        if f.exists():
            return f
    raise SystemExit(f'no Constella {ext} for {w}')


def picture(w, size=384):
    """the cut-out fitted into a square (its alpha box, 92 % of the square), webp data URL"""
    im = Image.open(source(w, 'png')).convert('RGBA')
    a = np.array(im)[:, :, 3]
    ys, xs = np.nonzero(a > 8)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    k = size * 0.92 / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    sq = Image.new('RGBA', (size, size), (255, 255, 255, 0))
    sq.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    buf = io.BytesIO()
    sq.save(buf, 'WEBP', quality=88, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


QS = [q for day in DAYS.values() for q in day] + [DEMO]
words = sorted({w for q in QS for w in [*q['front'], q['back']]})
letters = sorted({w[0] for w in words} | {q['sound'] for q in QS})
VOICE.mkdir(parents=True, exist_ok=True)
clips, data, pics, made = {}, {}, {}, []
for w in words:
    src = source(w, 'mp3')
    dst = VOICE / f'rw_{w}.mp3'
    clips[f'w:{w}'] = [dst.name, *trim(src, dst)]
    pics[w] = picture(w)
    tag = lambda f: 'pack' if 'lesson-pack' in str(f) else 'PENDING' if '_pending' in str(f) else 'constella'
    made.append(f'{w} ({tag(source(w, "png"))}/{tag(src)})')
for L in letters:
    dst = VOICE / f'rs_{L}.mp3'
    clips[f's:{L}'] = [dst.name, *trim(SOUNDS / f'{SOUND_FILE[L]}.mp3', dst)]
# the new instruction (made once with the tutor voice — see the docstring)
TUTOR = {'t:findtoy': ['t_findtoy.mp3', 0.0, 1.245, 2.256], 'k:findtoy': ['k_findtoy.mp3', 0.0, 1.137, 2.376]}
clips.update(TUTOR)
for k, c in clips.items():
    data[k] = base64.b64encode((VOICE / c[0]).read_bytes()).decode()

js = ['/* generated by tools/build_ready.py — do not edit (the days are in ../days.js, the table the three games share) */',
      'window.TOY_READY = ' + json.dumps({'pics': pics, 'demo': DEMO}, ensure_ascii=False) + ';',
      '/* a listed week/day: its words, letter sounds and the "toy" instruction join the game\'s voice (js/voice.js,',
      '   voice-data.js) before js/audio.js reads it — the Constella recordings take over the old s: / w: clips there */',
      '(function () {',
      "  const q = new URLSearchParams(location.search), w = parseInt(q.get('week'), 10), d = parseInt(q.get('day'), 10);",
      '  const row = (window.WR_DAYS || {})[`${w}-${d}`];   // the day\'s row of ../days.js',
      "  if (!row || row.game !== 'toy-catch' || !window.CLAW_VOICE) return;",
      '  const key = `w${w}d${d}`;',
      '  window.TOY_READY.days = { [key]: row.rounds }; window.TOY_READY.key = key;',
      '  Object.assign(window.CLAW_VOICE.clips, ' + json.dumps(clips) + ');',
      '  Object.assign(window.CLAW_VOICE_DATA, ' + json.dumps(data) + ');',
      '})();', '']
(ROOT / 'js/ready.js').write_text('\n'.join(js), encoding='utf-8')
print('words:', ', '.join(made))
print('sounds:', ', '.join(letters))
print('js/ready.js', round((ROOT / 'js/ready.js').stat().st_size / 1024), 'KB')
