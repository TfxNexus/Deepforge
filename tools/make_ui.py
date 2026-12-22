"""Draw the 16-bit UI kit (frames, buttons, icons, background tile) and the pixel portraits.
Run from the repo root: python tools/make_ui.py   (needs Pillow)"""
import random
from PIL import Image, ImageDraw
OUT = '#140b1e'

def save(im, name): im.save(f'art/ui/{name}.png')

def frame(name, rings, fill=None, size=24, rivet=None):
    """A 9-slice frame: rings of (top-left colour, bottom-right colour) from the outside in."""
    im = Image.new('RGBA', (size, size), fill or (0, 0, 0, 0)); d = ImageDraw.Draw(im); m = size - 1
    for i, (a, b) in enumerate(rings):
        d.line([(i, m-i), (i, i), (m-i, i)], fill=a); d.line([(i, m-i), (m-i, m-i), (m-i, i)], fill=b)
    for x, y in ((0, 0), (0, m), (m, 0), (m, m)): im.putpixel((x, y), (0, 0, 0, 0))   # stepped corner
    if rivet:
        o, hi, mid = rivet
        for x, y in ((0, 0), (size-6, 0), (0, size-6), (size-6, size-6)):
            d.rectangle([x, y, x+5, y+5], fill=o); d.rectangle([x+1, y+1, x+4, y+4], fill=mid)
            d.rectangle([x+1, y+1, x+2, y+2], fill=hi)
    save(im, name)

# panel: gold trim around carved wood, with a gem rivet in each corner
frame('panel', [(OUT, OUT), ('#ffe08a', '#a8661f'), ('#e8a93a', '#7a4416'), (OUT, OUT), ('#8a5636', '#4a2a24'), (OUT, OUT)],
      fill='#241a3f', rivet=(OUT, '#fff3b0', '#ff5f98'))
frame('card', [(OUT, OUT), ('#8b7bb8', '#4a3d70'), ('#5c4d8a', '#33294f'), (OUT, OUT)], size=16, fill='#2a1f47')
for name, hi, face, lo in (('btn-gold', '#fff0a8', '#f2b63d', '#a8661f'), ('btn-blue', '#9d90e0', '#54479a', '#2f275e'),
                           ('btn-pink', '#ffd0e0', '#ff86ad', '#b03e6e'), ('btn-off', '#4d4468', '#342c4c', '#231d36')):
    frame(name, [(OUT, OUT), (hi, lo), (hi, lo), (face, lo)], fill=face, size=16)

# seamless cobblestone wall for the page background
random.seed(7); W = 64
im = Image.new('RGB', (W, W), '#120d22'); d = ImageDraw.Draw(im)
for row in range(4):
    x = -8 if row % 2 else 0
    while x < W:
        w = 16
        base = random.choice(['#1f1838', '#211a3c', '#1c1633'])
        for off in (0, W):
            a, b = x + off, row * 16
            d.rectangle([a+1, b+1, a+w-2, b+14], fill=base)
            d.line([(a+2, b+1), (a+w-3, b+1)], fill='#2c2450'); d.line([(a+2, b+14), (a+w-3, b+14)], fill='#171129')
        x += w
for _ in range(40): im.putpixel((random.randrange(W), random.randrange(W)), (48, 40, 82))
save(im, 'wall')

# 12x12 icons: o outline, then one letter per colour
PAL = {'o': OUT, 'w': '#ffffff', 'y': '#ffd34d', 'Y': '#c9861f', 'p': '#ff86ad', 'P': '#b03e6e', 'c': '#8be9ff',
       'C': '#3f8fd0', 'g': '#c9d3e0', 'G': '#6d7694', 'b': '#b9784a', 'B': '#6b4430', 's': '#ffd9c0', 'v': '#b9a2ff', 'V': '#6b4fd0'}
ICONS = {
 'heroes': ['...oooooo...','..oppppppo..','.opppppppPo.','.oppsssspPo.','.opsssssspo.','.opsosssops.','.opsssssspo.','..osssssso..','..oocccCoo..','.occccccCCo.','.occccccCCo.','..oooooooo..'],
 'forge':  ['............','..ooooooo...','.ogggggggo..','.oggggggGo..','..oooboooo..','....obo.....','....obBo....','.....obBo...','......obBo..','.......obBo.','........oBo.','.........o..'],
 'ascend': ['.....oo.....','....oyyo....','....oyyo....','ooooyyyyoooo','oyyyywyyyyYo','.oyywyyyyYo.','..oyyyyyYo..','..oyyyyyYo..','.oyyyooyYYo.','.oyyo..oYYo.','oyYo....oYYo','ooo......ooo'],
 'relics': ['............','..oooooooo..','.occwcccCCo.','occwccccCCCo','oooooooooooo','.ocwcccCCCo.','..ocwccCCo..','...ocwCCo...','....ocCo....','.....oo.....','............','............'],
 'quests': ['.ooooooooo..','oYyyyyyyyyo.','.oyyyyyyyyo.','.oyBBBBByyo.','.oyyyyyyyyo.','.oyBBBByyyo.','.oyyyyyyyyo.','.oyBBBBByyo.','.oyyyyyyyyo.','..oyyyyyyyYo','..ooooooooo.','............'],
 'ranks':  ['oooooooooooo','oyoywyyyyoyo','oyoywyyyYoyo','oooywyyYYooo','..oyyyyYYo..','...oyyYYo...','....oyYo....','....oyYo....','...oyyYYo...','..oyyyyYYo..','..oooooooo..','............'],
 'awards': ['.oppo..oCCo.','.oppo..oCCo.','..oppooCCo..','...oppCCo...','...ooooooo..','..oyyyyyyYo.','.oyywyyyyyYo','.oywyyyyyyYo','.oyyyyyyyYYo','..oyyyyyYYo.','...ooooooo..','............'],
 'account':['....oooo....','...ovvvvo...','..ovwvvvVo..','..ovvvvvVo..','..ovvvvvVo..','...ovvvVo...','....oooo....','..oovvvvoo..','.ovvvvvvvVo.','ovvvvvvvvVVo','ovvvvvvvvVVo','oooooooooooo'],
 'gem':    ['....oooo....','...ovwvvo...','..ovwvvvVo..','.ovwvvvvvVo.','owwwvvvvVVVo','ooooooooooVo','.ovvvvVVVVo.','..ovvvVVVo..','...ovvVVo...','....ovVo....','.....oo.....','............'],
}
for name, rows in ICONS.items():
    im = Image.new('RGBA', (12, 12))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r[:12]):
            if ch in PAL: im.putpixel((x, y), tuple(int(PAL[ch][i:i+2], 16) for i in (1, 3, 5)) + (255,))
    save(im, 'i-' + name)

# pixel versions of the painted portraits (the originals are kept)
def pixel(src, dst, size, colours=56):
    im = Image.open(src).convert('RGB').resize(size, Image.LANCZOS)
    im.quantize(colours, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(dst, optimize=True)
for h in ['brindle', 'moss', 'tamsin', 'orrin', 'vex', 'iris', 'kael', 'nyx']:
    pixel(f'art/{h}-face.webp', f'art/{h}-face16.png', (48, 56))
    w, hh = Image.open(f'art/{h}.webp').size
    pixel(f'art/{h}.webp', f'art/{h}-16.png', (160, round(160 * hh / w)), 64)
