#!/usr/bin/env python3
"""With-Ready rounds (../days.js, the table the three games share: rows with "game": "croco") → the pictures and voices their words need, from Constella only:

  - card picture: the FP.K lesson packs (phonics-kit lessonpack.picture), else 공통자료/constella-words/<w>.png (pictures
    downloaded from the Constella asset library, 2026-12-29), cut and fitted exactly like tools/rep_cards.py
    → assets/cards/<w>.webp. A card that is already there stays. No picture anywhere (elf, eggplant) → a word-only card.
  - word voice: a clip already in js/voice.js stays; else the pack's recording, else constella-words/<w>.mp3, else
    constella-words/_pending/<w>.mp3 (a temporary stand-in until Constella has one: panda, tomato = TTS, 2026-12-30),
    trimmed and levelled like tools/build_voice.py → assets/voice/w_<w>.mp3. No recording anywhere → no voice.
    (The _pending word-card PNGs are NOT used here: a word with no picture keeps Croco's word-only card.)
  - letter sounds for the words' first letters that the game lacks: Constella's letter sounds as Phonics Island keeps
    them (Phonics_island/fpr_assets/audio/음가, 음가_목록.csv) → assets/voice/s_<l>.mp3.
  - expected phonemes for the server judge (the company phonics-api's own G2P, phonics-kit papi.g2p, cached; key
    ~/.config/phonics-api/key, never printed) for the words js/phonemes.js lacks → ready-words.js `ph`.
  - js/ready-words.js (each word: card or null, the coloured letter = the first one, ph), js/voice.js + js/voice-data.js
    (the new clips added; the others untouched), then tools/card_boxes.py.
  The rounds include each row's `again` (the Play Again set, week 7).
  When a real picture / recording comes for a word (constella-words/<w>.png|mp3): delete assets/cards/<w>.webp or the
  w:<w> clip's entry in js/voice.js first, then run this again (a card or clip that is already there stays).

usage: uv run --with pillow --with numpy --with scipy python tools/build_ready.py
"""
import base64, json, pathlib, re, subprocess, sys, tempfile

import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
PH = pathlib.Path.home() / 'Documents/Jini/2026/Phonics'
PACKS = PH / '공통자료'
CONSTELLA = PACKS / 'constella-words'
SOUNDS = PH / 'Phonics_island/fpr_assets/audio/음가'
PENDING = CONSTELLA / '_pending'
SOUND_FILE = {'a': 's-short a.mp3', 'b': 's-b.mp3', 'c': 's-hard c.mp3', 'd': 's-d.mp3', 'e': 's-short e.mp3', 'f': 's-f.mp3',
              'g': 's-g.mp3', 'h': 's-h.mp3', 'i': 's-short i.mp3', 'j': 's-j.mp3', 'k': 's-k.mp3', 'l': 's-l.mp3',
              'm': 's-m.mp3', 'n': 's-n.mp3', 'o': 's-short o.mp3', 'p': 's-p.mp3', 'q': 's-q.mp3', 'r': 's-r.mp3',
              's': 's-s1.mp3', 't': 's-t.mp3', 'u': 's-short u.mp3', 'v': 's-v.mp3', 'w': 's-w.mp3', 'y': 's-y.mp3',
              'z': 's-z.mp3'}
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from rep_cards import cut_white, fit_card  # noqa: E402
import lessonpack  # noqa: E402  (rep_cards put phonics-kit/tools on the path)

# ── the rounds: the croco rows of ../days.js ──
TABLE = json.loads((ROOT.parent / 'days.js').read_text(encoding='utf-8').split('window.WR_DAYS =', 1)[1].rsplit(';', 1)[0])
READY = {'w' + k.replace('-', 'd'): r['rounds'] + r.get('again', []) for k, r in TABLE.items() if r['game'] == 'croco'}
WORDS = list(dict.fromkeys(w for rounds in READY.values() for r in rounds for w in r))
print(len(READY), 'days ·', len(WORDS), 'words')

# ── trim + level (= tools/build_voice.py) ──
SR = 24000
FR = int(SR * .01)
LEAD, TAIL = .10, .25


def decode(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def speech(x, floor_db=-50):
    n = len(x) // FR
    rms = np.sqrt((x[:n * FR].reshape(n, FR) ** 2).mean(1) + 1e-12)
    return rms, np.nonzero(rms > rms.max() * 10 ** (floor_db / 20))[0]


def trim(raw, dst, target_db=-17, floor_db=-50):
    _, act = speech(decode(raw), floor_db)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-t', f'{(act[-1] + 1) * FR / SR + TAIL:.3f}',
                    '-c:a', 'copy', '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '0', str(dst)], check=True)
    y = decode(dst)
    rms, act = speech(y, floor_db)
    voiced = rms[act[0]:act[-1] + 1]
    loud = np.sqrt((voiced[voiced > voiced.max() * .1] ** 2).mean())
    g = min(10 ** (target_db / 20) / loud, 10 ** (-1 / 20) / np.abs(y).max())
    start = max(0., act[0] * FR / SR - LEAD)
    return round(start, 3), round(float(g), 3), round(len(y) / SR - start, 3)


def mono(src):
    """mono 96 kbps MP3 first (= build_voice.py mono; the packs' and Constella's files are 256 kbps stereo or WAV)"""
    tmp = pathlib.Path(tempfile.mkdtemp(prefix='croco_ready_')) / (pathlib.Path(src).stem + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '96k',
                    '-map_metadata', '-1', str(tmp)], check=True)
    return tmp


def pack_audio(w):
    for d in sorted(PACKS.glob('*-lesson-pack')):
        for ext in ('.mp3', '.wav'):
            f = d / 'words' / f'{w}{ext}'
            if f.exists():
                return f
    return None


# ── cards ──
cards, made, no_pic = {}, [], []
for w in WORDS:
    dst = ROOT / 'assets/cards' / f'{w}.webp'
    if dst.exists():
        cards[w] = f'assets/cards/{w}.webp'
        continue
    pic = lessonpack.picture(w) or (str(CONSTELLA / f'{w}.png') if (CONSTELLA / f'{w}.png').exists() else None)
    if not pic:
        cards[w] = None
        no_pic.append(w)
        continue
    im, _ = cut_white(Image.open(pic))
    fit_card(im).save(dst, 'WEBP', quality=90, method=6)
    cards[w] = f'assets/cards/{w}.webp'
    made.append(f'{w} ({"pack" if "lesson-pack" in str(pic) else "constella"})')
print('new cards:', ', '.join(made) or '-', '· no picture:', ', '.join(no_pic) or '-')

# ── voices ──
VJ = ROOT / 'js/voice.js'
vtxt = VJ.read_text(encoding='utf-8')
voice = json.loads(vtxt.split('=', 1)[1].rstrip().rstrip(';'))
clips = voice['clips']
added, no_voice = [], []
for w in WORDS:
    if f'w:{w}' in clips:
        continue
    raw = pack_audio(w) or next((f for f in (CONSTELLA / f'{w}.mp3', PENDING / f'{w}.mp3') if f.exists()), None)
    if not raw:
        no_voice.append(w)
        continue
    dst = ROOT / 'assets/voice' / f'w_{w}.mp3'
    clips[f'w:{w}'] = [dst.name, *trim(mono(raw), dst, floor_db=-40)]
    added.append(f'w:{w}')
for L in dict.fromkeys(w[0] for w in WORDS):
    if f's:{L}' in clips or L not in SOUND_FILE:
        continue
    dst = ROOT / 'assets/voice' / f's_{L}.mp3'
    clips[f's:{L}'] = [dst.name, *trim(mono(SOUNDS / SOUND_FILE[L]), dst, target_db=-18, floor_db=-40)]
    added.append(f's:{L}')
print('new clips:', ', '.join(added) or '-', '· no voice:', ', '.join(no_voice) or '-')
if added:
    head = vtxt.split('=', 1)[0]
    VJ.write_text(head + '= ' + json.dumps(voice, ensure_ascii=False, indent=0) + ';\n', encoding='utf-8')
    DJ = ROOT / 'js/voice-data.js'
    dtxt = DJ.read_text(encoding='utf-8')
    data = json.loads(dtxt.split('=', 1)[1].rstrip().rstrip(';'))
    for k in added:
        data[k] = base64.b64encode((ROOT / 'assets/voice' / clips[k][0]).read_bytes()).decode()
    DJ.write_text(dtxt.split('=', 1)[0] + '= ' + json.dumps(data) + ';\n', encoding='utf-8')

# ── expected phonemes (server judge) for the words js/phonemes.js lacks ──
PHJ = json.loads((ROOT / 'js/phonemes.js').read_text(encoding='utf-8').split('=', 1)[1].rstrip().rstrip(';'))
sys.path.insert(0, str(PH / 'phonics-kit/tools'))
import papi  # noqa: E402
ph = {}
for w in WORDS:
    if w in PHJ:
        continue
    try:
        ph.update(papi.g2p([w], log=lambda *a: None))
    except Exception as e:  # (a word the server's G2P can't read: the on-device check only)
        print('no phonemes:', w, str(e)[:80])
print('phonemes:', ', '.join(f'{w} {" ".join(p)}' for w, p in ph.items()) or '-')

# ── the words for the game ──
out = {w: {'w': w, 'card': cards[w], 'hl': 0, 'hn': 1, **({'ph': ph[w]} if w in ph else {})} for w in WORDS}
(ROOT / 'js/ready-words.js').write_text('/* generated by tools/build_ready.py — the With-Ready words (js/ready.js): card picture or null '
                                       '(a word-only card), the coloured letter = the first one, ph = expected phonemes js/phonemes.js lacks */\nwindow.CROCO_READY_WORDS = '
                                       + json.dumps(out, separators=(',', ':')) + ';\n', encoding='utf-8')
subprocess.run([sys.executable, str(ROOT / 'tools/card_boxes.py')], check=True)
