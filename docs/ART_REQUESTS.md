# Art to make

Everything here is made on one free site, **PixAI** (https://pixai.art). Cropping, background removal, resizing and animation are done in the code tools, so send the raw images.

## Steps on PixAI
1. Sign in at pixai.art and claim the daily credits (10,000 a day when checked on 2026-12-23; unused ones carry over).
2. Pick the model you used for the heroes (Tsubaki). If your version is gone, use the newest Tsubaki and make everything in one set with it.
3. Paste the prompt, add the negative prompt, set the shape listed below, and generate.
4. Check the cost on the Generate button first. Four images with the default model were about 3,600 credits (PixAI blog, 2026-11-30), so one or two images at a time goes further.
5. For a second view of the same girl, use her first image as the reference image, so face, hair and clothes match.
6. Download the original file (not a screenshot) and rename it as listed.
7. Before publishing, check the usage terms on the model's page.

Upload the images to the chat, zipped or one by one, together with the latest repo zip.

## Batch 1: ninth hero (M27)
A suggestion; change anything. Name **Sora**, role cartographer, silver hair, crimson coat, brass lantern.

Portrait, tall (2:3), save as `sora-portrait.png`:
```
anime key visual, cute adult woman miner, upper body portrait,
big expressive eyes, soft cel shading, clean lineart,
short silver hair with a side braid,
crimson explorer coat, holding a brass lantern, calm smile,
simple dark background, mobile gacha game character art
```
Negative: `pixel art, realistic, 3d, bad hands, extra fingers, text, watermark`

Mine sprite front, square (1:1), portrait as reference, save as `sora-front.png`:
```
pixel art, chibi, cute adult woman miner, full body, front view, standing straight,
short silver hair with a side braid, crimson explorer coat, dark trousers, brown boots,
arms slightly away from the body, empty hands, feet visible, centered,
plain pure white background, no shadow
```
Mine sprite side, same settings, save as `sora-side.png`: the same prompt with `side view, facing right` instead of `front view`.
Negative for both: `weapon, tool, props, background scenery, cropped feet, multiple characters, text, watermark`

## Batch 2: endless zone scenery (M25)
Three new zones. Each needs a square backdrop (1:1, save as `zoneN-bg.png`) and a wide tunnel (16:9, save as `zoneN-tunnel.png`; it gets cropped to 12:7).

Start every prompt with:
```
pixel art, 16-bit game background, deep underground cave, no people, rich colors, soft glow,
```
| N | Zone | Add for the backdrop | Add for the tunnel |
|---|---|---|---|
| 7 | Sunken Garden | `one giant flower of glowing coral in the center, vines, turquoise and pink light` | `flooded path leading into the distance, coral and lilies on both sides` |
| 8 | Clockwork Deep | `one huge ancient brass gear in the center, pipes, warm amber light` | `old rail track leading into the distance, gears and pipes on both sides` |
| 9 | Starfall Abyss | `one fallen glowing star crystal in the center, floating rocks, indigo and gold light` | `narrow rock bridge leading into the distance, stars and crystals on both sides` |

Negative: `character, person, text, watermark, frame, ui, blurry, 3d render`

## Batch 3: outfit (M26)
Start with one to test the pipeline: a winter outfit for Brindle. Use her existing images from `art/` as references (upload the `.webp` files directly; if PixAI refuses them, ask for PNG copies).

Repeat the portrait, front and side prompts above with her details:
```
messy orange hair, red winter coat with white fur trim, knitted scarf, warm boots
```
Save as `brindle-winter-portrait.png`, `brindle-winter-front.png`, `brindle-winter-side.png`.

## What makes a sprite usable
- Whole body visible, feet included, nothing cut off.
- Plain white background, no shadow, empty hands.
- Arms a little away from the body, so they can be moved.
- Same proportions as Brindle's sprite (large head, about two and a half heads tall).
