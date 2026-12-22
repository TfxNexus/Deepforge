# Hero art

AI-generated portraits, made with PixAI (model: Tsubaki 3.5). Seed not recorded.

All eight heroes have three files in `art/`: `<id>-face.webp` (card, 288x336), `<id>.webp` (full view) and `<id>-chibi.webp` (mine sprite, two 48x60 walk frames).

Chibis are original pixel art, 48x60 per frame, drawn at 2x in the 144x142 scene. The portraits are not used to make them.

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
