# Hero art

AI-generated portraits, made with PixAI (model: Tsubaki 3.5). Seed not recorded.

All nine heroes have three files in `art/`: `<id>-face.webp` (card, 288x336), `<id>.webp` (full view) and `<id>-chibi.webp` (mine sprite sheet, 14 frames of 256x256). The game shows `<id>-face16.png` (60x70) on cards, made from the portrait.

## Style
Anime, pixelated: painted portraits on cards, pixel chibis in the mine, pixel fonts and square-cornered pink and lavender UI.

## Sprites
Brindle is the reference: PixAI full-body pixel chibi, front and side view, plain white background, empty hands. Her sheet is 14 frames of 256x256: 6 side walk, 6 side mine, front blink, front idle. The pickaxe and sparks are added in post.
All eight now use this layout. The other seven were rigged from PixAI front and side images (arm, legs, blink, prop and effects added in post).
Scenery: `art/bg-N.webp` (576x576 backdrop) and `art/tun-N.webp` (288x168 tunnel), N = zone 1-6.

Before adding more, confirm the model's usage terms on its PixAI page.

## Pixel versions
After adding or changing a portrait, add the hero id in `tools/make_ui.py` and run it. It writes `<id>-face16.png`, which the game shows, and `<id>-16.png`, which it does not use at present.

## Prompt (Brindle)
```
anime key visual, cute adult woman miner, upper body portrait,
big expressive eyes, soft cel shading, clean lineart,
messy orange hair,
amber work jacket, holding a small pickaxe, cheerful smile,
simple dark background, mobile gacha game character art
```
Negative: `pixel art, realistic, 3d, bad hands, extra fingers, text, watermark`

## App icons
`python tools/make_icons.py` builds `favicon.ico` and everything in `icons/` from Brindle's portrait. Bump the cache version afterwards.

## Link preview
`art/og.jpg` (1200x630) is what chat apps show for the site. Rebuild it with `tools/make_og.js` after changing portraits.

## The guide
Brindle's guide uses `art/brindle-face.webp`. A dedicated pose could replace it in `js/guide.js`.

What to generate next is in `ART_REQUESTS.md`.

## Sora and outfits
`tools/rig_new.py` builds their 14-frame sheets from `art/src/<name>-front.png` and `-side.png` (256x256, transparent, feet on row 253). Arm, leg, hip and eye positions for each are in `RIGS` at the top. An outfit uses the names `<hero>-<outfit>.webp`, `-face.webp`, `-face16.png` and `-chibi.webp`, plus a row in `OUTFITS` in `js/data.js`.

## Zone scenery
`art/bg-N.webp` (576x576) and `art/tun-N.webp` (288x168) for N from 1 to 9. To add more, raise `ART_ZONES` in `js/data.js` and keep `ENDLESS` the same length, so names stay with their pictures.

## Adding a hero
Add the images to `art/`, a row in `HEROES` and three stories in `STORIES` (`js/data.js`), a card colour in `tools/make_ui.py` and `css/style.css`, the files to `sw.js`, then bump the version. All eight rooms are taken: the ninth hero stands in the shaft (`SHAFT` in `js/scene.js`), and a tenth needs a new spot.
