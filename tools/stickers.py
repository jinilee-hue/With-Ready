"""Friend face stickers for the 'seen it' stamp: a square crop of each friend's face from the jump pictures, 256 px webp.
Run from the With-Ready folder:  uv run --with pillow python tools/stickers.py"""
from PIL import Image
BOX = {'bobo': (150, 70, 600, 520), 'tata': (165, 40, 635, 510), 'nunu': (215, 60, 685, 530)}   # face (+ ears / tuft) in the jump picture
for n, box in BOX.items():
    im = Image.open(f'assets/img/chars/{n}-jump.webp').convert('RGBA').crop(box).resize((256, 256), Image.LANCZOS)
    im.save(f'assets/img/stickers/{n}.webp', quality=90)
    print(n, im.size)
