"""Rebuild walk frames 0-5 of the rigged chibi sheets from each standing frame.
Each leg is cut out once and moved on its own, so no leftover copy stays behind.
Run from the repo root: python tools/fix_walk.py   (needs Pillow; Brindle is left as is)"""
from PIL import Image

# hip line, leg x-range, split between the two legs at the hip and at the feet
LEGS = {'moss': (214,104,160,129,128), 'tamsin': (188,108,166,133,138), 'orrin': (188,104,158,130,134),
        'vex': (184,112,160,134,135), 'iris': (220,122,164,141,142), 'kael': (200,128,166,153,152),
        'nyx': (194,112,162,139,143)}
# per frame: near dx, near lift, far dx, far lift, body bob
# Frame 0 is left untouched (all zeros), so running this again gives the same result.
STEPS = [(0,0,0,0,0), (5,0,-5,0,0), (1,0,-1,5,2), (-4,0,3,2,1), (-7,0,6,0,0), (-2,5,1,0,2)]
FOOT = 250

for name, (hip, x0, x1, s0, s1) in LEGS.items():
    path = f'art/{name}-chibi.webp'
    sheet = Image.open(path).convert('RGBA')
    base = sheet.crop((0, 0, 256, 256))
    near, far, body = (Image.new('RGBA', (256, 256)) for _ in range(3))
    for y in range(256):
        split = s0 + (s1 - s0) * max(0, y - hip) / (FOOT - hip)
        for x in range(256):
            p = base.getpixel((x, y))
            if y < hip or x < x0 or x >= x1: body.putpixel((x, y), p)
            elif x < split: near.putpixel((x, y), p)
            else: far.putpixel((x, y), p)
    for f, (ndx, nlift, fdx, flift, bob) in enumerate(STEPS):
        out = Image.new('RGBA', (256, 256))
        for leg, dx, lift in ((far, fdx, flift), (near, ndx, nlift)):   # near leg drawn on top
            moved = Image.new('RGBA', (256, 256))
            top, bottom = hip - bob, FOOT - lift
            for y in range(top, bottom + 1):
                t = (y - top) / (bottom - top)
                row = leg.crop((0, round(hip + t * (FOOT - hip)), 256, round(hip + t * (FOOT - hip)) + 1))
                moved.paste(row, (round(dx * t), y))
            out.alpha_composite(moved)
        shifted = Image.new('RGBA', (256, 256))
        shifted.paste(body, (0, -bob))
        out.alpha_composite(shifted)
        sheet.paste(out, (f * 256, 0))
    sheet.save(path, lossless=True)
    print('fixed', name)
