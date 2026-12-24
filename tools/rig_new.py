"""Build 14-frame chibi sheets from a front and a side view (art/src/<name>-front.png, -side.png,
256x256, transparent, feet on row 253). Frames: 0-5 walk, 6-11 mine, 12 blink, 13 idle.
Run from the repo root: python tools/rig_new.py   (needs Pillow)"""
from PIL import Image, ImageDraw

OUT = (29, 15, 36, 255)
# arm: outline on the side view; pivot: shoulder; hand: where the pick is held; leg: x range and hip row
# of the near leg; far: how far behind it the other leg stands; eyes: boxes on the front view
RIGS = {
    'sora': dict(arm=[(113,132),(120,128),(127,132),(129,174),(132,183),(130,193),(120,194),(117,183),(112,178),(112,148)],
                 pivot=(120,135), hand=(124,188), leg=(113,136,204), far=10, eyes=[(108,91,121,104),(133,91,146,104)]),
    'brindle-winter': dict(arm=[(119,150),(127,146),(134,151),(135,180),(135,190),(132,194),(130,204),(119,204),(117,192),(115,182),(117,163)],
                 pivot=(126,151), hand=(124,198), leg=(119,142,203), far=8, eyes=[(105,101,119,115),(133,101,147,115)]),
}
SWING = [0, -18, -6, 14, 24, 8]                     # arm while walking, degrees, positive is forward
STEPS = [(0,0,0,0,0), (5,0,-5,0,0), (1,0,-1,5,2), (-4,0,3,2,1), (-7,0,6,0,0), (-2,5,1,0,2)]  # near dx, lift, far dx, lift, bob
MINE = [(55,50), (125,100), (158,140), (92,40), (48,-35), (34,-48)]  # arm swing, pick angle

def turn(point, pivot, deg):
    import math
    x, y, a = point[0] - pivot[0], point[1] - pivot[1], math.radians(deg)
    return (pivot[0] + x * math.cos(a) + y * math.sin(a), pivot[1] - x * math.sin(a) + y * math.cos(a))

def pickaxe(angle, at):
    """A small pickaxe whose handle starts just behind the hand and points along angle."""
    import math
    im = Image.new('RGBA', (256, 256)); d = ImageDraw.Draw(im)
    a = math.radians(angle); ux, uy = math.cos(a), -math.sin(a)
    p = lambda along, side=0: (at[0] + ux * along - uy * side, at[1] + uy * along + ux * side)
    d.line([p(-9), p(40)], fill=OUT, width=7); d.line([p(-8), p(39)], fill=(150, 92, 52, 255), width=3)
    head = [p(29, -24), p(39, -14), p(45, 0), p(39, 14), p(29, 24), p(36, 9), p(37, 0), p(36, -9)]
    d.polygon(head, fill=(184, 196, 216, 255), outline=OUT)
    d.line([p(39, -11), p(43, 0), p(39, 11)], fill=(238, 244, 255, 255), width=2)
    return im

def split(side, outline):
    """(body with the arm painted out, the arm alone)"""
    mask = Image.new('1', (256, 256)); ImageDraw.Draw(mask).polygon(outline, fill=1)
    body, arm = side.copy(), Image.new('RGBA', (256, 256))
    for y in range(256):
        xs = [x for x in range(256) if mask.getpixel((x, y))]
        if not xs: continue
        for x in xs: arm.putpixel((x, y), side.getpixel((x, y)))
        # repaint the coat with the cloth just in front of the arm
        for i, x in enumerate(xs):
            if side.getpixel((x, y))[3]:
                src = side.getpixel((min(255, xs[-1] + 2 + (len(xs) - 1 - i) % 7), y))
                if src[3] and sum(src[:3]) < 520: body.putpixel((x, y), src)
                else: body.putpixel((x, y), side.getpixel((max(0, xs[0] - 2), y)))
    return body, arm

def shade(im, k):
    r, g, b, a = im.split()
    return Image.merge('RGBA', [c.point(lambda v: int(v * k)) for c in (r, g, b)] + [a])

def paste(dst, im, x=0, y=0):
    layer = Image.new('RGBA', (256, 256)); layer.paste(im, (x, y), im)
    dst.alpha_composite(layer)

def build(name, r):
    side = Image.open(f'art/src/{name}-side.png').convert('RGBA')
    front = Image.open(f'art/src/{name}-front.png').convert('RGBA')
    body, arm = split(side, r['arm'])
    x0, x1, hip = r['leg']
    leg = Image.new('RGBA', (256, 256)); leg.paste(body.crop((x0, hip - 4, x1, 256)), (x0, hip - 4))
    torso = body.copy(); torso.paste((0, 0, 0, 0), (0, hip + 2, 256, 256))

    def pose(step, swing, pick):
        ndx, nl, fdx, fl, bob = step
        f = Image.new('RGBA', (256, 256))
        paste(f, shade(leg, .72), r['far'] + fdx, -fl)
        paste(f, leg, ndx, -nl)
        paste(f, torso, 0, bob)
        hand = turn(r['hand'], r['pivot'], swing)
        paste(f, pickaxe(pick, hand), 0, bob)
        paste(f, arm.rotate(swing, Image.NEAREST, center=r['pivot']), 0, bob)
        return f

    frames = [pose(s, w, 42 + w) for s, w in zip(STEPS, SWING)]
    mine = [pose(STEPS[0], w, p) for w, p in MINE]
    d = ImageDraw.Draw(mine[4])                     # sparks on the strike
    tip = turn(r['hand'], r['pivot'], MINE[4][0])
    for dx, dy, s in ((34, 26, 5), (46, 14, 2), (24, 38, 3), (48, 34, 2)):
        x, y = tip[0] + dx, min(248, tip[1] + dy)
        d.line([(x - s, y), (x + s, y)], fill=(255, 226, 110, 255), width=2)
        d.line([(x, y - s), (x, y + s)], fill=(255, 226, 110, 255), width=2)

    idle = Image.new('RGBA', (256, 256))
    paste(idle, pickaxe(72, (168, 196)))            # propped beside her
    paste(idle, front)
    blink = idle.copy(); d = ImageDraw.Draw(blink)
    for a, b, c, e in r['eyes']:
        skin = front.getpixel(((a + c) // 2, e + 4))
        d.ellipse((a - 1, b, c + 1, e + 1), fill=skin)
        y = b + (e - b) * 2 // 3
        d.line([(a + 1, y - 2), ((a + c) // 2, y + 1), (c - 1, y - 2)], fill=OUT, width=2)

    sheet = Image.new('RGBA', (256 * 14, 256))
    for i, f in enumerate(frames + mine + [blink, idle]):
        sheet.paste(f, (i * 256, 0))
    sheet.save(f'art/{name}-chibi.webp', lossless=True)

for name, rig in RIGS.items():
    build(name, rig)
