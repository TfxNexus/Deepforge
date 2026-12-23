"""Build the app icons from Brindle's portrait. Run from the repo root: python tools/make_icons.py (needs Pillow)"""
from PIL import Image, ImageDraw

face = Image.open('art/brindle-face.webp').convert('RGB')
head = face.crop((24, 8, 264, 248))  # square around her face
BG, GOLD = (20, 11, 30), (255, 211, 77)

def icon(size, pad=0.0, frame=True):
    """pad is the share of each side left plain, so round or squircle masks don't cut the face."""
    im = Image.new('RGB', (size, size), BG)
    m = round(size * pad)
    im.paste(head.resize((size - 2 * m, size - 2 * m), Image.LANCZOS), (m, m))
    if frame:
        ImageDraw.Draw(im).rectangle([0, 0, size - 1, size - 1], outline=GOLD, width=max(1, size // 24))
    return im

icon(512).save('icons/icon-512.png', optimize=True)
icon(192).save('icons/icon-192.png', optimize=True)
icon(512, .1, False).save('icons/icon-maskable-512.png', optimize=True)
icon(180, 0, False).save('icons/apple-touch-icon.png', optimize=True)
icon(32).save('icons/favicon-32.png', optimize=True)
icon(48).save('favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
