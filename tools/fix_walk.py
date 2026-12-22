"""Rebuild walk frames 1-5 of the rigged chibi sheets from each standing frame.
Each leg is cut out once and moved on its own, and the near arm (with whatever it holds) is
cut out and swung from the shoulder. The torso behind it is filled from a mining frame.
Run from the repo root: python tools/fix_walk.py   (needs Pillow; Brindle is left as is)"""
from PIL import Image, ImageDraw

# hip line, leg x-range, split between the two legs at the hip and at the feet
LEGS = {'moss': (214,104,160,129,128), 'tamsin': (188,108,166,133,138), 'orrin': (188,104,158,130,134),
        'vex': (184,112,160,134,135), 'iris': (220,122,164,141,142), 'kael': (200,128,166,153,152),
        'nyx': (194,112,162,139,143)}
# per frame: near dx, near lift, far dx, far lift, body bob
# Frame 0 is left untouched (all zeros), so running this again gives the same result.
STEPS = [(0,0,0,0,0), (5,0,-5,0,0), (1,0,-1,5,2), (-4,0,3,2,1), (-7,0,6,0,0), (-2,5,1,0,2)]
FOOT = 250

# near arm: outline in frame coordinates, shoulder pivot, swing strength, mining frame that shows the torso behind it
ARMS = {
 'moss':   ([(100,116),(111,114),(116,125),(117,140),(114,150),(115,172),(112,178),(117,185),(121,195),(121,216),(84,216),(84,190),(97,180),(96,172),(95,150),(97,125)], (106,118), 1.0, 9),
 'tamsin': ([(111,108),(122,108),(126,125),(128,144),(139,145),(139,158),(130,164),(135,172),(133,183),(122,187),(110,183),(108,165),(108,125)], (118,113), 1.0, 9),
 'orrin':  ([(112,108),(122,108),(128,122),(124,134),(123,145),(128,156),(148,157),(148,144),(166,144),(166,174),(148,174),(148,166),(127,167),(124,171),(110,171),(104,165),(104,154),(110,153),(106,132),(106,120)], (116,113), 1.0, 8),
 'vex':    ([(112,129),(121,129),(123,145),(125,158),(129,166),(130,175),(127,186),(118,186),(115,175),(115,160),(112,145)], (117,129), 1.1, None),
 'iris':   ([(124,108),(134,108),(139,125),(137,140),(138,152),(134,158),(141,165),(139,177),(128,177),(122,158),(118,155),(120,135),(121,118)], (129,116), 0.6, None),
 'kael':   ([(128,113),(143,113),(143,126),(142,140),(141,150),(149,155),(147,165),(143,169),(130,169),(126,155),(126,145),(130,135),(128,125)], (136,116), 1.0, 9),
 'nyx':    ([(117,105),(128,106),(132,114),(128,128),(122,134),(123,152),(127,162),(128,168),(150,168),(151,155),(156,155),(166,174),(151,193),(149,178),(128,178),(126,183),(114,183),(111,176),(107,178),(107,168),(111,165),(109,150),(109,128),(111,115)], (120,112), 0.85, 9),
}
# leftmost torso pixel: nothing is filled in behind the arm left of this
EDGE = {'moss': 100, 'tamsin': 113, 'orrin': 112, 'vex': 115, 'iris': 120, 'kael': 128, 'nyx': 112}
SWING = [0, -20, -6, 15, 26, 8]   # degrees per frame, opposite to the near leg; positive is forward

def lift_staff(base):
    """Iris's arm and staff lie over a plain coat: paint the coat back in and draw a fresh staff to swing."""
    mask = Image.new('1', (256, 256)); d = ImageDraw.Draw(mask)
    d.polygon(ARMS['iris'][0], fill=1); d.line([(141, 118), (124, 213)], fill=1, width=16); d.rectangle((129, 115, 151, 121), fill=1)
    coat = base.copy()
    for y in range(105, 216):
        for x in range(116, 154):
            if mask.getpixel((x, y)) and base.getpixel((x, y))[3]:
                shade = 214 if x < 123 else 232 if x < 128 else 246
                coat.putpixel((x, y), (shade, shade - 6, shade - 14, 255))
    staff = Image.new('RGBA', (256, 256)); d = ImageDraw.Draw(staff)
    d.line([(140, 118), (123, 212)], fill=(29, 15, 36, 255), width=6); d.line([(140, 118), (123, 212)], fill=(244, 238, 230, 255), width=2)
    for box in ((133, 117, 148, 120), (139, 110, 142, 129)): d.rectangle(box, fill=(255, 226, 154, 255))
    return coat, staff

def split_arm(sheet, base, outline, donor, edge):
    """Return (standing pose without its arm, the arm on its own)."""
    mask = Image.new('1', (256, 256)); ImageDraw.Draw(mask).polygon(outline, fill=1)
    behind = sheet.crop((donor * 256, 0, donor * 256 + 256, 256)) if donor is not None else None
    torso, arm = base.copy(), Image.new('RGBA', (256, 256))
    for y in range(256):
        hole = [x for x in range(256) if mask.getpixel((x, y))]
        for x in hole:
            arm.putpixel((x, y), base.getpixel((x, y)))
            if x < edge: torso.putpixel((x, y), (0, 0, 0, 0))
            elif behind:
                p = behind.getpixel((x, y)); torso.putpixel((x, y), p if p[3] > 200 else (0, 0, 0, 0))
            else:   # plain clothing: mirror the pixels just right of the arm
                torso.putpixel((x, y), base.getpixel((min(255, 2 * hole[-1] - x + 1), y)) if base.getpixel((x, y))[3] else (0, 0, 0, 0))
    return torso, arm

for name, (hip, x0, x1, s0, s1) in LEGS.items():
    path = f'art/{name}-chibi.webp'
    sheet = Image.open(path).convert('RGBA')
    base = sheet.crop((0, 0, 256, 256))
    outline, pivot, power, donor = ARMS[name]
    art, staff = lift_staff(base) if name == 'iris' else (base, None)
    torso, arm = split_arm(sheet, base, outline, donor, EDGE[name])
    if staff:   # keep the sleeve cut from the original, but use the repainted coat underneath
        torso = art
        arm.alpha_composite(staff)
    near, far, body = (Image.new('RGBA', (256, 256)) for _ in range(3))
    for y in range(256):
        split = s0 + (s1 - s0) * max(0, y - hip) / (FOOT - hip)
        for x in range(256):
            p = torso.getpixel((x, y))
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
        if f:   # frame 0 stays the untouched standing pose
            swung = Image.new('RGBA', (256, 256))
            swung.paste(arm.rotate(SWING[f] * power, Image.NEAREST, center=pivot), (0, -bob))
            out.alpha_composite(swung)
        else:
            out = base
        sheet.paste(out, (f * 256, 0))
    sheet.save(path, lossless=True)
    print('fixed', name)
