"""Draw the 16-bit UI kit (frames, buttons, icons, background tile) and the pixel portraits.
Run from the repo root: python tools/make_ui.py   (needs Pillow)
Everything is drawn at 1 art pixel = 1 CSS pixel, so the UI is as finely detailed as the miners.
Keep the border-image slice numbers in css/style.css equal to the S values below."""
import math, random
from PIL import Image, ImageDraw

def rgb(c, a=255): return tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) + (a,)
def mix(a, b, t): return tuple(round(a[i]*(1-t) + b[i]*t) for i in range(3)) + (255,)
OUT = rgb('#140b1e')
CLEAR = (0, 0, 0, 0)
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

def ramp(base):
    """Five shades of one colour: shadows lean purple, highlights lean warm white."""
    b = rgb(base); dark = rgb('#1c0f33'); lite = rgb('#fff8e8')
    return [mix(b, dark, .62), mix(b, dark, .34), b, mix(b, lite, .34), mix(b, lite, .7)]

GOLD, BRASS_D = ramp('#e8a93a'), ramp('#8a4f1c')
WOOD = ramp('#7a4a34'); STONE = ramp('#7466a8'); PLUM = ramp('#2c2150'); STEEL = ramp('#8b7bb8')

def save(im, name): im.save(f'art/ui/{name}.png', optimize=True)

def put(im, x, y, c):
    if 0 <= x < im.width and 0 <= y < im.height: im.putpixel((x, y), c)

def band(d, S, i, tl, br):
    """One 1px ring at inset i: top/left in one colour, bottom/right in another."""
    m = S-1-i
    d.line([(i, m), (i, i), (m, i)], fill=tl); d.line([(i, m), (m, m), (m, i)], fill=br)

def stud(im, x, y, r, pal):
    """A domed rivet of radius r."""
    for j in range(-r-1, r+2):
        for i in range(-r-1, r+2):
            q = math.hypot(i, j)
            if q > r+.9: continue
            if q > r-.1: put(im, x+i, y+j, OUT); continue
            v = 2 - (i+j)/max(1, r)*1.3
            put(im, x+i, y+j, pal[max(0, min(4, round(v)))])
    put(im, x-r//2, y-r//2, rgb('#ffffff'))

def gem(im, x, y, r, pal):
    """A diamond-cut gem with four shaded facets."""
    for j in range(-r-1, r+2):
        for i in range(-r-1, r+2):
            q = abs(i)+abs(j)
            if q > r+1: continue
            if q == r+1: put(im, x+i, y+j, OUT); continue
            k = (4 if j < 0 else 2) if i < 0 else (3 if j < 0 else 1)
            if q <= r//2: k = min(4, k+1)
            put(im, x+i, y+j, pal[k])
    put(im, x-1, y-r//2, rgb('#ffffff'))

# ---------- big window frames (slice S, edges repeat) ----------
def window(name, S, W, trim, body, inner, kind, jewel, fill):
    """kind 'wood' = planks with grain, 'stone' = carved blocks."""
    im = Image.new('RGBA', (W, W), fill); d = ImageDraw.Draw(im); rnd = random.Random(name)
    rings = [(OUT, OUT), (trim[4], trim[2]), (trim[3], trim[1]), (trim[2], trim[1]), (trim[1], trim[0]), (OUT, OUT),
             *[(body[2], body[2])]*8, (OUT, OUT), (inner[3], inner[1]), (inner[1], inner[2]), (OUT, OUT)]
    for i, (a, b) in enumerate(rings): band(d, W, i, a, b)
    T, lo, hi = len(rings), 6, 14          # the plank/stone band runs from lo to hi-1
    period = W - 2*S
    def texture(along, depth):             # colour of the band at (position along the edge, depth into it)
        p = along % period; k = depth - lo
        if k == 0: return body[3]
        if k == hi-lo-1: return body[1]
        if kind == 'wood':
            if p == 0: return OUT
            if p == 1: return body[3]
            if (k in (2, 5) and (p*7+k*3) % 23 > 6) or (k == 3 and 9 < p < 17): return body[1]
            if (p-25)**2/9 + (k-3.5)**2 < 2.2: return body[0]
        else:
            q = (p + (period//4 if k > 3 else 0)) % (period//2)
            if q == 0 or k == 4: return body[0]
            if q == 1 or k == 5: return body[3]
            if (p*31 + k*17) % 19 == 0: return body[1]
            if (p*13 + k*7) % 29 == 0: return body[4]
        return body[2]
    for a in range(T, W-T):
        for k in range(lo, hi):
            put(im, a, k, texture(a, k)); put(im, k, a, texture(a, k))
            put(im, a, W-1-k, mix(texture(a, k), OUT, .25)); put(im, W-1-k, a, mix(texture(a, k), OUT, .25))
    mid = S + period//2
    for x, y in ((mid, 3), (mid, W-4), (3, mid), (W-4, mid)): stud(im, x, y, 2, jewel if kind == 'stone' else trim)
    # corner plate: drawn once, mirrored to the four corners
    c = Image.new('RGBA', (S, S)); k = ImageDraw.Draw(c)
    L, t = S-2, 15
    shape = [(0, 4), (4, 0), (L, 0), (L+1, 5), (L-4, 9), (t+3, 10), (t, t), (10, t+3), (9, L-4), (5, L+1), (0, L)]
    k.polygon(shape, fill=trim[2], outline=OUT)
    k.line([(4, 1), (L-1, 1)], fill=trim[4]); k.line([(1, 4), (1, L-1)], fill=trim[4])
    k.line([(5, 2), (L-2, 2)], fill=trim[3]); k.line([(2, 5), (2, L-2)], fill=trim[3])
    k.line([(t+3, 8), (L-4, 8)], fill=trim[0]); k.line([(8, t+3), (8, L-4)], fill=trim[0])
    k.line([(t+2, 7), (L-4, 7)], fill=trim[1]); k.line([(7, t+2), (7, L-4)], fill=trim[1])
    k.line([(14, 4), (L-3, 4)], fill=trim[1]); k.line([(14, 5), (L-3, 5)], fill=trim[4])   # engraved groove
    k.line([(4, 14), (4, L-3)], fill=trim[1]); k.line([(5, 14), (5, L-3)], fill=trim[4])
    gem(c, 8, 8, 6, jewel)
    stud(c, L-4, 4, 2, trim); stud(c, 4, L-4, 2, trim)
    for px, py, fx, fy in ((0, 0, 0, 0), (W-S, 0, 1, 0), (0, W-S, 0, 1), (W-S, W-S, 1, 1)):
        q = c.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if fx else c
        q = q.transpose(Image.Transpose.FLIP_TOP_BOTTOM) if fy else q
        im.alpha_composite(q, (px, py))
    for x, y in ((0, 0), (1, 0), (0, 1), (2, 0), (0, 2), (1, 1)):
        for a, b in ((x, y), (W-1-x, y), (x, W-1-y), (W-1-x, W-1-y)): put(im, a, b, CLEAR)
    save(im, name)

window('panel', 28, 96, GOLD, WOOD, GOLD, 'wood', ramp('#ff5f98'), rgb('#231a40'))
window('cave', 28, 96, STEEL, STONE, GOLD, 'stone', ramp('#3fc4f0'), CLEAR)

# ---------- small plate (ore counter, zone name, ability bar, toast) ----------
def plate(name, S=14, W=44, trim=GOLD, face=PLUM, jewel=None):
    im = Image.new('RGBA', (W, W), face[2]); d = ImageDraw.Draw(im)
    for i, (a, b) in enumerate([(OUT, OUT), (trim[4], trim[2]), (trim[3], trim[1]), (trim[1], trim[0]), (OUT, OUT), (face[0], face[3]), (face[1], face[2])]):
        band(d, W, i, a, b)
    jewel = jewel or trim
    for x, y in ((5, 5), (W-6, 5), (5, W-6), (W-6, W-6)): stud(im, x, y, 3, jewel)
    for x, y in ((0, 0), (1, 0), (0, 1)):
        for a, b in ((x, y), (W-1-x, y), (x, W-1-y), (W-1-x, W-1-y)): put(im, a, b, CLEAR)
    save(im, name)
plate('plate', jewel=ramp('#ff5f98'))

# ---------- hero / item cards, one per accent colour ----------
def card(name, accent):
    S, W = 14, 44; a = ramp(accent)
    im = Image.new('RGBA', (W, W), PLUM[2]); d = ImageDraw.Draw(im)
    for i, (x, y) in enumerate([(OUT, OUT), (STEEL[3], STEEL[1]), (STEEL[2], STEEL[0]), (OUT, OUT), (a[1], a[2]), (PLUM[0], PLUM[3])]):
        band(d, W, i, x, y)
    for p in range(S, W-S, 4):                     # notches along the steel edge
        for x, y in ((p, 1), (p, W-2), (1, p), (W-2, p)): put(im, x, y, STEEL[4])
    c = Image.new('RGBA', (S, S)); k = ImageDraw.Draw(c)
    k.polygon([(0, 2), (2, 0), (13, 0), (13, 3), (11, 5), (6, 5), (5, 6), (5, 11), (3, 13), (0, 13)], fill=a[2], outline=OUT)
    k.line([(2, 1), (12, 1)], fill=a[4]); k.line([(1, 2), (1, 12)], fill=a[4])
    k.line([(6, 4), (10, 4)], fill=a[0]); k.line([(4, 6), (4, 10)], fill=a[0])
    stud(c, 4, 4, 2, a)
    for px, py, fx, fy in ((0, 0, 0, 0), (W-S, 0, 1, 0), (0, W-S, 0, 1), (W-S, W-S, 1, 1)):
        q = c.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if fx else c
        q = q.transpose(Image.Transpose.FLIP_TOP_BOTTOM) if fy else q
        im.alpha_composite(q, (px, py))
    for x, y in ((0, 0), (1, 0), (0, 1)):
        for u, v in ((x, y), (W-1-x, y), (x, W-1-y), (W-1-x, W-1-y)): put(im, u, v, CLEAR)
    save(im, name)

CARDS = {'card': '#8b7bb8', 'card-brindle': '#e0a458', 'card-moss': '#58d6c4', 'card-tamsin': '#ff7a3d', 'card-orrin': '#9fb4c8',
         'card-vex': '#b28dff', 'card-iris': '#ffe29a', 'card-kael': '#7ff0ff', 'card-nyx': '#ff6fa3', 'card-sora': '#e8586a', 'card-done': '#ffd34d',
         'card-rc': '#aeb8c6', 'card-rr': '#5fb4ff', 'card-re': '#d28bff', 'card-rl': '#ffb347'}
for n, c in CARDS.items(): card(n, c)

# ---------- buttons ----------
def button(name, base, rim, S=10, W=32, glow=True):
    f = ramp(base); r = ramp(rim)
    im = Image.new('RGBA', (W, W), f[2]); d = ImageDraw.Draw(im)
    for y in range(W):                                   # dithered shine at the top, shade at the bottom
        for x in range(W):
            if y < 8 and BAYER[y % 4][x % 4] < (8-y)*2.2: im.putpixel((x, y), f[3])
            if y > W-10 and BAYER[y % 4][x % 4] < (y-(W-10))*2: im.putpixel((x, y), f[1])
    for i, (a, b) in enumerate([(OUT, OUT), (r[4], r[1]), (r[2], r[0]), (OUT, OUT), (f[4], f[0])]): band(d, W, i, a, b)
    d.line([(5, W-6), (W-6, W-6)], fill=f[0])
    for x, y in ((6, 6), (W-7, 6), (6, W-8), (W-7, W-8)):
        put(im, x, y, f[4] if glow else f[3]); put(im, x+1, y+1, f[0]); put(im, x+1, y, f[1]); put(im, x, y+1, f[1])
    for x, y in ((0, 0), (1, 0), (0, 1)):
        for a, b in ((x, y), (W-1-x, y), (x, W-1-y), (W-1-x, W-1-y)): put(im, a, b, CLEAR)
    for x, y in ((1, 1), (W-2, 1), (1, W-2), (W-2, W-2)): put(im, x, y, OUT)
    save(im, name)
button('btn-gold', '#f2b63d', '#e8a93a')
button('btn-blue', '#4f4394', '#8b7bb8')
button('btn-pink', '#ff86ad', '#ffc2d8')
button('btn-off', '#342c4c', '#54487a', glow=False)

# ---------- ability slots ----------
def slot(name, rim, base, W=60):
    r = ramp(rim); f = ramp(base)
    im = Image.new('RGBA', (W, W)); d = ImageDraw.Draw(im); c = (W-1)/2
    for y in range(W):
        for x in range(W):
            q = math.hypot(x-c, y-c*.85)/(W*.62)
            v = max(0, 1-q)*2.6 + (BAYER[y % 4][x % 4]/16-.5)*.8
            im.putpixel((x, y), f[max(0, min(3, int(v)+0))])
    for i, (a, b) in enumerate([(OUT, OUT), (r[4], r[2]), (r[3], r[1]), (r[2], r[1]), (r[1], r[0]), (OUT, OUT), (f[0], f[2])]): band(d, W, i, a, b)
    for x, y in ((4, 4), (W-5, 4), (4, W-5), (W-5, W-5)): stud(im, x, y, 3, r)
    for x, y in ((W//2, 2), (W//2, W-3), (2, W//2), (W-3, W//2)): gem(im, x, y, 2, r)
    for x, y in ((0, 0), (1, 0), (0, 1)):
        for a, b in ((x, y), (W-1-x, y), (x, W-1-y), (W-1-x, W-1-y)): put(im, a, b, CLEAR)
    save(im, name)
for suffix, size in (('', 60), ('-s', 44)):            # small ones are for phones and short screens
    slot('slot' + suffix, '#e8a93a', '#6a58b8', size)
    slot('slot-on' + suffix, '#ffc2d8', '#e0487a', size)
    slot('slot-off' + suffix, '#6d5f9c', '#342c4c', size)

# ---------- progress bar ----------
def bar():
    im = Image.new('RGBA', (32, 20), rgb('#0d0818')); d = ImageDraw.Draw(im)
    for i, (a, b) in enumerate([(OUT, OUT), (STEEL[4], STEEL[1]), (STEEL[2], STEEL[0]), (OUT, OUT)]):
        d.line([(i, 19-i), (i, i), (31-i, i)], fill=a); d.line([(i, 19-i), (31-i, 19-i), (31-i, i)], fill=b)
    for x, y in ((3, 3), (28, 3), (3, 16), (28, 16)): put(im, x, y, STEEL[4])
    for x, y in ((0, 0), (31, 0), (0, 19), (31, 19)): put(im, x, y, CLEAR)
    save(im, 'bar')
bar()

# ---------- seamless stone wall behind the page (kept dim so it doesn't compete) ----------
def wall(W=192):
    rnd = random.Random(7); mortar = rgb('#0e0a1a')
    im = Image.new('RGB', (W, W), mortar[:3])
    y = 0
    for h in (30, 34, 26, 32, 38, 32):
        x = rnd.randrange(40); end = x + W
        while x < end:
            w = min(rnd.randrange(30, 60), end-x)
            if end-x-w < 24: w = end-x
            base = rgb(rnd.choice(['#1d1735', '#201939', '#1a1531', '#221a3c']))
            for j in range(h-2):
                for i in range(w-2):
                    edge = min(i, j, w-3-i, h-3-j)
                    if edge == 0 and (i in (0, w-3)) and (j in (0, h-3)): continue
                    c = base
                    if j < 2 or i < 1: c = mix(base, rgb('#6a5aa0'), .22)
                    elif j > h-6 or i > w-5: c = mix(base, mortar, .45)
                    n = rnd.random()
                    if n < .05: c = mix(c, mortar, .4)
                    elif n > .975: c = mix(c, rgb('#7a68b0'), .22)
                    im.putpixel(((x+i) % W, (y+j) % W), c[:3])
            if w > 34 and rnd.random() < .6:          # a crack
                cx, cy = rnd.randrange(8, w-8), 2
                for _ in range(rnd.randrange(7, 15)):
                    im.putpixel(((x+cx) % W, (y+cy) % W), mortar[:3]); cy += 1; cx += rnd.choice((-1, 0, 1))
            x += w
        y += h
    save(im, 'wall')
wall()

# ---------- icons: shapes on a 32x32 grid, rasterised at each size and shaded like sprites ----------
def icon(size, layers):
    """layers: (kind, points, colour). Each layer gets its own rim light and shadow, then one dark outline."""
    k = size/32; im = Image.new('RGBA', (size, size))
    P = lambda pts: [(round(x*k), round(y*k)) for x, y in pts]
    for kind, pts, col in layers:
        m = Image.new('1', (size, size)); d = ImageDraw.Draw(m)
        if kind == 'poly': d.polygon(P(pts), fill=1)
        elif kind == 'oval': d.ellipse(P(pts), fill=1)
        elif kind == 'line': d.line(P(pts), fill=1, width=max(1, round(3.2*k)))
        elif kind == 'thin': d.line(P(pts), fill=1, width=max(1, round(1.4*k)))
        box = m.getbbox()
        if not box: continue
        r = ramp(col); px = m.load(); x0, y0, x1, y1 = box
        inside = lambda x, y: 0 <= x < size and 0 <= y < size and px[x, y]
        flat = kind == 'thin'
        if not flat:                                   # separate this shape from the ones under it
            for y in range(size):
                for x in range(size):
                    if not inside(x, y) and im.getpixel((x, y))[3] and any(inside(x+a, y+b) for a, b in ((1,0),(-1,0),(0,1),(0,-1))):
                        im.putpixel((x, y), OUT)
        for y in range(y0, y1):
            for x in range(x0, x1):
                if not px[x, y]: continue
                t = ((x-x0)/max(1, x1-x0) + (y-y0)/max(1, y1-y0))/2
                v = 2.75 - t*1.7 + (BAYER[y % 4][x % 4]/16-.5)*.55
                if not inside(x-1, y) or not inside(x, y-1): v += 1.1
                elif not inside(x+1, y) or not inside(x, y+1): v -= 1.2
                im.putpixel((x, y), rgb(col) if flat else r[max(0, min(4, round(v)))])
    a = im.copy()
    for y in range(size):
        for x in range(size):
            if not a.getpixel((x, y))[3] and any(0 <= x+i < size and 0 <= y+j < size and a.getpixel((x+i, y+j))[3] for i, j in ((1,0),(-1,0),(0,1),(0,-1))):
                im.putpixel((x, y), OUT)
    return im

def P(c, *p): return ('poly', p, c)
def O(c, a, b): return ('oval', (a, b), c)
def L(c, *p): return ('line', p, c)
def T(c, *p): return ('thin', p, c)
def star(cx, cy, R, r, n=5, a0=-math.pi/2):
    return [(cx+math.cos(a0+i*math.pi/n)*(R if i % 2 == 0 else r), cy+math.sin(a0+i*math.pi/n)*(R if i % 2 == 0 else r)) for i in range(n*2)]
def spark(x, y, s=3, c='#ffffff'): return [T(c, (x-s, y), (x+s, y)), T(c, (x, y-s), (x, y+s))]

def gear_shape():
    pts = []
    for i in range(8):
        a = i*math.pi/4
        for da, r in ((-.30, 11), (-.19, 14.6), (.19, 14.6), (.30, 11)): pts.append((16+math.cos(a+da)*r, 16+math.sin(a+da)*r))
    return pts
PICK = [L('#a8663a', (7, 28), (21, 11)), T('#6b3f28', (9, 27), (13, 22)), P('#c9d3e0', (8, 9), (15, 3), (23, 4), (29, 12), (30, 21), (25, 14), (21, 10), (15, 8)), O('#e8a93a', (19, 8), (25, 14))]
CRYSTAL = [P('#5fb4ff', (3, 27), (3, 17), (7, 12), (11, 17), (12, 27)), P('#8be9ff', (10, 28), (9, 9), (16, 2), (22, 9), (21, 28)),
           P('#4fd6c8', (20, 27), (21, 16), (26, 12), (29, 17), (28, 27)), T('#ffffff', (13, 10), (13, 22)), P('#8d8a99', (2, 27), (10, 25), (22, 26), (30, 27), (28, 30), (4, 30))]
ICONS = {
    'heroes': [P('#e8864a', (5, 27), (3, 14), (8, 5), (16, 2), (24, 5), (29, 14), (27, 27), (22, 24), (10, 24)),
               P('#ffd9c0', (9, 12), (23, 12), (23, 21), (19, 25), (13, 25), (9, 21)), P('#ff8a4c', (7, 14), (9, 7), (16, 5), (23, 7), (25, 14), (20, 11), (17, 15), (14, 11), (11, 14)),
               P('#7c3aed', (11, 16), (14, 16), (14, 20), (11, 20)), P('#7c3aed', (18, 16), (21, 16), (21, 20), (18, 20)), T('#ffffff', (12, 16), (12, 17)), T('#ffffff', (19, 16), (19, 17)),
               T('#c0506a', (15, 23), (17, 23)), P('#ffcf4a', (8, 7), (12, 3), (20, 3), (24, 7)), O('#8be9ff', (14, 2), (18, 7)), P('#54479a', (7, 30), (11, 25), (21, 25), (25, 30))],
    'forge': [P('#8d96b0', (2, 9), (10, 9), (10, 7), (27, 7), (27, 14), (21, 15), (20, 19), (23, 24), (25, 25), (25, 29), (8, 29), (8, 25), (11, 24), (13, 19), (12, 15), (6, 13)),
              P('#c9d3e0', (10, 8), (26, 8), (26, 10), (10, 10)), L('#a8663a', (20, 8), (29, 1)), P('#e8a93a', (13, 1), (19, 0), (24, 6), (19, 9)), *spark(8, 4, 3, '#ffd34d'), O('#ff7a3d', (14, 24), (18, 27))],
    'ascend': [P('#ffd34d', *star(16, 17, 15, 6.6)), P('#fff0a8', *star(16, 17, 7, 3.2)), *spark(5, 5, 3), *spark(27, 27, 2), *spark(27, 6, 2, '#ffb0d0')],
    'relics': [P('#4fd6ff', (2, 12), (9, 4), (23, 4), (30, 12), (16, 30)), P('#8be9ff', (9, 5), (23, 5), (20, 12), (12, 12)), P('#c8f6ff', (3, 12), (9, 5), (12, 12)),
               P('#3f8fd0', (20, 12), (29, 12), (16, 28)), P('#2f6fb8', (12, 12), (20, 12), (16, 28)), T('#ffffff', (11, 7), (16, 7)), *spark(26, 4, 3)],
    'quests': [P('#ffe6b0', (7, 4), (26, 4), (26, 27), (7, 27)), O('#e8c078', (3, 2), (10, 8)), P('#e8c078', (6, 2), (27, 2), (27, 7), (6, 7)), P('#e8c078', (5, 25), (25, 25), (25, 30), (5, 30)), O('#d0a058', (22, 24), (29, 30)),
               T('#8a5636', (11, 11), (22, 11)), T('#8a5636', (11, 15), (20, 15)), T('#8a5636', (11, 19), (22, 19)), P('#e0487a', *star(21, 22, 5, 2.4)), L('#ffffff', (12, 22), (13, 23))],
    'ranks': [L('#e8a93a', (8, 7), (3, 8), (4, 14), (11, 17)), L('#e8a93a', (24, 7), (29, 8), (28, 14), (21, 17)), P('#ffd34d', (7, 3), (25, 3), (23, 15), (19, 19), (13, 19), (9, 15)),
              P('#e8a93a', (14, 19), (18, 19), (19, 24), (13, 24)), P('#8a5636', (8, 24), (24, 24), (25, 30), (7, 30)), P('#fff0a8', *star(16, 10, 5, 2.2)), T('#ffd34d', (11, 27), (21, 27)), *spark(27, 3, 2)],
    'awards': [P('#e0487a', (6, 1), (13, 1), (19, 14), (13, 16)), P('#5fb4ff', (26, 1), (19, 1), (13, 14), (19, 16)), O('#e8a93a', (6, 11), (26, 31)), O('#ffd34d', (9, 14), (23, 28)), P('#fff0a8', *star(16, 21, 6, 2.6)), *spark(26, 12, 2)],
    'account': [O('#54479a', (2, 2), (30, 30)), P('#b9a2ff', (7, 27), (9, 21), (13, 18), (19, 18), (23, 21), (25, 27), (21, 29), (11, 29)), O('#ffd9c0', (10, 6), (22, 19)),
                P('#e0487a', (10, 12), (11, 6), (16, 4), (21, 6), (22, 12), (18, 9), (15, 11), (13, 9)), T('#3a2050', (13, 13), (13, 14)), T('#3a2050', (19, 13), (19, 14))],
    'gear': [P('#c9d3e0', *gear_shape()), O('#8d96b0', (8, 8), (24, 24)), O('#e8a93a', (11, 11), (21, 21)), O('#2a1f47', (13, 13), (19, 19))],
    'crate': [P('#b9784a', (3, 10), (29, 10), (29, 29), (3, 29)), P('#d69a60', (5, 3), (27, 3), (30, 10), (2, 10)), P('#94603a', (7, 14), (25, 14), (25, 25), (7, 25)),
              L('#b9784a', (8, 24), (24, 15)), P('#8d96b0', (3, 10), (7, 10), (7, 29), (3, 29)), P('#8d96b0', (25, 10), (29, 10), (29, 29), (25, 29)), P('#ffd34d', (13, 8), (19, 8), (19, 15), (13, 15)), O('#2a1430', (15, 10), (17, 13)), *spark(26, 3, 3)],
    'oc': [P('#ffd34d', (18, 1), (5, 18), (13, 18), (9, 31), (27, 12), (18, 12), (24, 1)), P('#fff6c0', (18, 4), (9, 16), (15, 16), (14, 21), (22, 14), (16, 14), (20, 4)), *spark(5, 6, 3, '#8be9ff'), *spark(27, 24, 3, '#8be9ff')],
    'rally': [P('#ff5f98', (16, 29), (3, 16), (2, 9), (6, 4), (11, 4), (16, 9), (21, 4), (26, 4), (30, 9), (29, 16)), O('#ffd0e0', (6, 7), (11, 12)), P('#ffd34d', (16, 10), (22, 17), (18, 17), (18, 23), (14, 23), (14, 17), (10, 17)), *spark(27, 2, 2), *spark(4, 24, 2, '#ffd34d')],
    'blast': [O('#54507a', (3, 9), (25, 31)), O('#8d86b8', (7, 13), (13, 19)), P('#8d96b0', (16, 7), (23, 5), (27, 12), (21, 15)), T('#c9a36a', (23, 8), (26, 4), (29, 5)), P('#ff7a3d', *star(27, 5, 5, 2)), P('#ffd34d', *star(27, 5, 2.8, 1.2)), T('#ff86ad', (8, 25), (12, 28))],
    'vein': CRYSTAL + spark(25, 6, 3) + spark(5, 7, 2),
    'gem': [P('#b9a2ff', (16, 1), (28, 10), (28, 21), (16, 31), (4, 21), (4, 10)), P('#d8ccff', (16, 2), (10, 11), (5, 10)), P('#efe8ff', (16, 2), (22, 11), (10, 11)), P('#9d84f0', (16, 2), (27, 10), (22, 11)),
            P('#c3adff', (10, 11), (22, 11), (16, 25)), P('#8b6fe0', (5, 11), (10, 11), (16, 29), (5, 20)), P('#6b4fd0', (22, 11), (27, 11), (27, 20), (16, 29)), T('#ffffff', (12, 13), (19, 13)), *spark(26, 4, 3)],
    'pick': PICK,
    # forge upgrades
    'lamp': [L('#8d96b0', (11, 6), (16, 1), (21, 6)), P('#8d96b0', (9, 6), (23, 6), (25, 10), (7, 10)), P('#ffcf4a', (9, 10), (23, 10), (23, 24), (9, 24)), P('#fff6c9', (13, 13), (19, 13), (19, 21), (13, 21)), P('#ff7a3d', (16, 13), (19, 20), (13, 20)), T('#54507a', (10, 10), (10, 24)), T('#54507a', (22, 10), (22, 24)), P('#8d96b0', (7, 24), (25, 24), (26, 30), (6, 30))],
    'cart': [P('#8be9ff', (6, 13), (9, 4), (13, 12)), P('#ff86ad', (12, 13), (17, 2), (21, 13)), P('#ffd34d', (19, 13), (24, 6), (27, 13)), P('#b9784a', (2, 12), (30, 12), (26, 24), (6, 24)), P('#8d96b0', (2, 12), (30, 12), (29, 15), (3, 15)), T('#5a3626', (12, 16), (13, 23)), T('#5a3626', (20, 16), (19, 23)), O('#54507a', (5, 22), (13, 30)), O('#54507a', (19, 22), (27, 30)), O('#c9d3e0', (8, 25), (10, 27)), O('#c9d3e0', (22, 25), (24, 27))],
    'anvil': [P('#8d96b0', (2, 8), (9, 8), (9, 6), (30, 6), (30, 13), (23, 14), (21, 19), (25, 24), (27, 25), (27, 30), (7, 30), (7, 25), (11, 24), (13, 19), (11, 14), (5, 12)), P('#c9d3e0', (9, 7), (29, 7), (29, 9), (9, 9)), P('#8be9ff', (16, 16), (19, 20), (16, 24), (13, 20))],
    'lens': [L('#a8663a', (20, 20), (29, 29)), O('#e8a93a', (2, 2), (25, 25)), O('#54479a', (6, 6), (21, 21)), O('#b28dff', (9, 9), (18, 18)), P('#ffffff', *star(13.5, 13.5, 4, 1.4, 4)), *spark(27, 6, 3, '#b9a2ff')],
    'globe': [O('#e0487a', (3, 3), (29, 29)), P('#ff86ad', (8, 8), (16, 6), (15, 13), (9, 16), (5, 14)), P('#ff86ad', (19, 15), (26, 14), (25, 22), (19, 25)), L('#ffd34d', (2, 21), (16, 19), (30, 10)), *spark(9, 9, 3)],
    # relics
    'lantern-old': [L('#6d7694', (12, 7), (16, 2), (20, 7)), P('#8a6a50', (9, 7), (23, 7), (24, 11), (8, 11)), P('#c99a3a', (10, 11), (22, 11), (22, 25), (10, 25)), P('#8a5a2a', (9, 25), (23, 25), (25, 30), (7, 30)), T('#2a1430', (12, 12), (17, 18), (14, 24)), T('#ffe6b0', (19, 14), (19, 20))],
    'pickhead': [P('#b0785a', (2, 22), (6, 11), (14, 6), (24, 7), (30, 18), (24, 13), (19, 12), (19, 17), (13, 17), (13, 12), (8, 15)), O('#e8a93a', (13, 9), (19, 15)), T('#7a3a28', (7, 13), (10, 11)), T('#7a3a28', (23, 10), (26, 13)), P('#8d8a99', (6, 26), (12, 22), (20, 25), (27, 23), (28, 29), (5, 30))],
    'dullgem': [P('#8a9a8a', (10, 4), (23, 6), (29, 16), (22, 28), (8, 27), (3, 15)), P('#aab8a8', (10, 5), (22, 7), (18, 14), (9, 13)), P('#6d7d74', (18, 14), (28, 16), (21, 27)), T('#e8f0e0', (11, 8), (15, 8))],
    'charm': [L('#e8a93a', (7, 2), (16, 10), (25, 2)), O('#e8a93a', (6, 9), (26, 29)), O('#54479a', (9, 12), (23, 26)), P('#58d6c4', (16, 13), (21, 19), (16, 25), (11, 19)), *spark(14, 17, 2)],
    'spore': [P('#e8d8c0', (12, 17), (20, 17), (22, 29), (10, 29)), O('#58d6c4', (3, 5), (29, 21)), P('#2a9a90', (4, 16), (28, 16), (24, 20), (8, 20)), O('#c8fff0', (8, 9), (13, 13)), O('#c8fff0', (18, 7), (22, 11)), O('#c8fff0', (21, 13), (24, 16)), *spark(27, 25, 3, '#8be9ff')],
    'echo': [O('#7d86a3', (7, 7), (25, 27)), P('#c9d3e0', (11, 10), (17, 9), (14, 14)), T('#8be9ff', (4, 8), (2, 16), (4, 24)), T('#8be9ff', (28, 8), (30, 16), (28, 24)), T('#ffffff', (13, 18), (16, 21), (20, 17)), O('#8be9ff', (14, 14), (18, 18))],
    'shard': [P('#8d96b0', (9, 29), (6, 16), (17, 2), (26, 13), (19, 20), (23, 27)), P('#c9d3e0', (8, 16), (17, 4), (14, 18)), T('#ff7a3d', (12, 24), (16, 18), (14, 14), (19, 9)), *spark(26, 5, 3, '#ffd34d')],
    'heart': [P('#c83a3a', (16, 30), (3, 16), (3, 8), (8, 4), (13, 5), (16, 9), (19, 5), (24, 4), (29, 8), (29, 16)), T('#ffd34d', (16, 10), (13, 16), (18, 19), (14, 25)), T('#ff7a3d', (13, 16), (7, 14)), T('#ff7a3d', (18, 19), (25, 14)), O('#ffb0a0', (6, 8), (10, 12))],
    'compass': [O('#e8a93a', (2, 2), (30, 30)), O('#2a1f47', (6, 6), (26, 26)), P('#b28dff', (16, 6), (19, 16), (13, 16)), P('#ff5f98', (16, 26), (19, 16), (13, 16)), O('#ffd34d', (14, 14), (18, 18)), T('#c3b8e6', (8, 16), (9, 16)), T('#c3b8e6', (23, 16), (24, 16))],
    'crown': [P('#ffd34d', (3, 25), (2, 8), (10, 15), (16, 4), (22, 15), (30, 8), (29, 25)), P('#e8a93a', (3, 23), (29, 23), (29, 28), (3, 28)), O('#e0487a', (13, 16), (19, 22)), O('#5fb4ff', (6, 18), (10, 22)), O('#5fb4ff', (22, 18), (26, 22)), *spark(16, 3, 3)],
    'seed': [O('#8a5636', (8, 12), (24, 30)), P('#b9784a', (11, 17), (16, 14), (14, 24)), L('#2f9a60', (16, 14), (16, 7)), P('#62c288', (16, 9), (8, 2), (4, 8), (10, 11)), P('#8fe0a8', (16, 8), (23, 1), (29, 5), (23, 11)), *spark(27, 19, 3, '#fff0a8')],
    'hourglass': [P('#e8a93a', (6, 2), (26, 2), (26, 6), (6, 6)), P('#e8a93a', (6, 26), (26, 26), (26, 30), (6, 30)), P('#8be9ff', (8, 6), (24, 6), (18, 16), (24, 26), (8, 26), (14, 16)), P('#ffd34d', (11, 9), (21, 9), (16, 15)), P('#ffd34d', (10, 25), (16, 19), (22, 25)), T('#ffffff', (10, 8), (13, 13))],
}
for name, shapes in ICONS.items():
    save(icon(32, shapes), 'i-' + name)
for name in ('oc', 'rally', 'blast', 'vein'):          # ability buttons are larger, so they get their own raster
    save(icon(48, ICONS[name]), 'i-' + name + '48')

# pixel versions of the card portraits (the full paintings are shown as they are)
def pixel(src, dst, size, colours=128):
    im = Image.open(src).convert('RGB').resize(size, Image.LANCZOS)
    im.quantize(colours, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(dst, optimize=True)
for h in ['brindle', 'moss', 'tamsin', 'orrin', 'vex', 'iris', 'kael', 'nyx', 'sora', 'brindle-winter']:
    pixel(f'art/{h}-face.webp', f'art/{h}-face16.png', (60, 70))
