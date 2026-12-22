# Hero art

AI-generated portraits, made with PixAI (model: Tsubaki 3.5). Seed not recorded.

All eight heroes have three files in `art/`: `<id>-face.webp` (card, 288x336), `<id>.webp` (full view) and `<id>-chibi.webp` (mine sprite, two 48x60 walk frames).

## Style
Anime, pixelated: painted portraits on cards, pixel chibis in the mine, pixel fonts and square-cornered pink and lavender UI.

## Sprites
Brindle is the reference: PixAI full-body pixel chibi, front and side view, plain white background, empty hands. Her sheet is 14 frames of 256x256: 6 side walk, 6 side mine, front blink, front idle. The pickaxe and sparks are added in post.
The other seven still use code-drawn 48x60 two-frame sheets until their PixAI sprites are made.

Before adding more, confirm the model's usage terms on its PixAI page.

## Prompt (Brindle)
```
anime key visual, cute adult woman miner, upper body portrait,
big expressive eyes, soft cel shading, clean lineart,
messy orange hair,
amber work jacket, holding a small pickaxe, cheerful smile,
simple dark background, mobile gacha game character art
```
Negative: `pixel art, realistic, 3d, bad hands, extra fingers, text, watermark`

## Adding a hero
Add all three images to `art/`, set `art:true` on the hero in `js/data.js`, add the files to `sw.js` and bump the version.
For the next one, keep the style lines and change only hair, outfit colour and prop.
