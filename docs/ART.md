# Hero art

AI-generated portraits, made with PixAI (model: Tsubaki 3.5). Seed not recorded.

| Hero | Files |
|---|---|
| Brindle | `art/brindle-face.webp` (card, 288x336), `art/brindle.webp` (full view) |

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
Add both images to `art/`, set `art:true` on the hero in `js/data.js`, add the files to `sw.js` and bump the version.
For the next one, keep the style lines and change only hair, outfit colour and prop.
