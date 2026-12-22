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

def ornate(name, gold, dark, gem, fill, stud):
    """A 40x40 9-slice (slice 13): layered bevel, filigree corners with a gem, studs repeated along each edge."""
    S = 40; im = Image.new('RGBA', (S, S), fill); d = ImageDraw.Draw(im)
    hi, mid, lo = gold
    for i, c in enumerate((OUT, hi, mid, lo, OUT, dark[0], dark[1], OUT)):
        d.rectangle([i, i, S-1-i, S-1-i], outline=c)
    # one stud in the middle of each edge (the edge tile is 14px long)
    for x, y in ((18, 1), (18, S-5), (1, 18), (S-5, 18)):
        d.rectangle([x, y, x+3, y+3], fill=stud[1], outline=OUT); im.putpixel((x+1, y+1), hex_(stud[0]))
    # corner piece, drawn once and mirrored
    c = Image.new('RGBA', (13, 13)); k = ImageDraw.Draw(c)
    k.polygon([(0, 2), (2, 0), (12, 0), (12, 4), (7, 4), (7, 7), (4, 7), (4, 12), (0, 12)], fill=mid, outline=OUT)
    k.line([(2, 1), (11, 1)], fill=hi); k.line([(1, 2), (1, 11)], fill=hi)
    k.line([(8, 3), (11, 3)], fill=lo); k.line([(3, 8), (3, 11)], fill=lo)
    k.polygon([(4, 1), (7, 4), (4, 7), (1, 4)], fill=gem[1], outline=OUT)
    k.line([(3, 3), (4, 2)], fill=gem[0]); c.putpixel((0, 0), (0, 0, 0, 0)); c.putpixel((1, 0), (0, 0, 0, 0)); c.putpixel((0, 1), (0, 0, 0, 0))
    for px, py, fx, fy in ((0, 0, 0, 0), (S-13, 0, 1, 0), (0, S-13, 0, 1), (S-13, S-13, 1, 1)):
        t = c.transpose(Image.FLIP_LEFT_RIGHT) if fx else c
        t = t.transpose(Image.FLIP_TOP_BOTTOM) if fy else t
        im.paste(t, (px, py), t)
    for x, y in ((0, 0), (0, S-1), (S-1, 0), (S-1, S-1)): im.putpixel((x, y), (0, 0, 0, 0))
    save(im, name)

def hex_(c): return tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) + (255,)

ornate('panel', ('#fff0a8', '#e8a93a', '#8a4f1c'), ('#8a5636', '#4a2a24'), ('#ffd0e0', '#ff5f98'), '#241a3f', ('#ffffff', '#ff86ad'))
ornate('cave', ('#d7cdf5', '#8b7bb8', '#4a3d70'), ('#5c4d8a', '#33294f'), ('#e0fbff', '#4fd6ff'), (0, 0, 0, 0), ('#ffffff', '#8be9ff'))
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
 'gear':   ['....oooo....','..o.oggo.o..','.ogooggoogo.','.oggggggggo.','ooggoooogGoo','oggGo..oggGo','oggGo..oggGo','ooggoooogGoo','.oggggggGGo.','.ogooggooGo.','..o.oGGo.o..','....oooo....'],
 'crate':  ['............','oooooooooooo','obbbbbbbbbBo','obBBBBBBBBBo','oooooooooooo','obbBbyybbBBo','obBbbyybBbBo','oBbbbbbbbbBo','obBbbbbbBbBo','obbBbbbBbbBo','oBBBBBBBBBBo','oooooooooooo'],
 'oc':     ['......oooo..','.....oyyYo..','....oyyYo...','...oywYo....','..oywyooooo.','.oyyyyyyyyo.','.ooooywyYo..','....oyyYo...','...oyyYo....','...oyYo.....','..oyYo......','..ooo.......'],
 'rally':  ['.oooo...oooo','oppppo.oppPo','opwppPopppPo','opwppppppPPo','oppppppppPPo','.opppppppPo.','..opppppPo..','...opppPo...','....opPo....','.....oo.....','............','............'],
 'blast':  ['........oyo.','.......oywyo','......ooooy.','...oooog....','..oGGGGGo...','.oGgwGGGGo..','.oGwGGGGGo..','.oGGGGGGGo..','.oGGGGGGGo..','..oGGGGGo...','...ooooo....','............'],
 'vein':   ['....oo......','...owco..oo.','...owcCo.oco','..owccCooccC','..owccCoocCC','.owcccCCocCC','.owccccCocCC','.occccCCocCo','.ocCCCCCoCCo','..oCCCCCoCo.','.oooooooooo.','............'],
 'gem':    ['....oooo....','...ovwvvo...','..ovwvvvVo..','.ovwvvvvvVo.','owwwvvvvVVVo','ooooooooooVo','.ovvvvVVVVo.','..ovvvVVVo..','...ovvVVo...','....ovVo....','.....oo.....','............'],
}
for name, rows in ICONS.items():
    im = Image.new('RGBA', (12, 12))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r[:12]):
            if ch in PAL: im.putpixel((x, y), tuple(int(PAL[ch][i:i+2], 16) for i in (1, 3, 5)) + (255,))
    save(im, 'i-' + name)

# pixel versions of the card portraits (the full paintings are shown as they are)
def pixel(src, dst, size, colours=56):
    im = Image.open(src).convert('RGB').resize(size, Image.LANCZOS)
    im.quantize(colours, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(dst, optimize=True)
for h in ['brindle', 'moss', 'tamsin', 'orrin', 'vex', 'iris', 'kael', 'nyx']:
    pixel(f'art/{h}-face.webp', f'art/{h}-face16.png', (48, 56))
