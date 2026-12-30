# Art

AI images made with PixAI (Tsubaki 3.5). Style: anime portraits, pixel chibis, square pink and lavender UI. Check the model's terms before adding more. How to request new art: `ART_REQUESTS.md`.

| File in `art/` | Size | Use |
|---|---|---|
| `<id>.webp` | tall painting | Full view |
| `<id>-face.webp` | 288x336 | Share card, guide |
| `<id>-face16.png` | 60x70 | Cards, made by `tools/make_ui.py` |
| `<id>-chibi.webp` | 14 frames of 256x256 | Mine: 6 walk, 6 mine, blink, idle |
| `bg-N.webp` / `tun-N.webp` | 576x576 / 288x168 | Zone N backdrop and tunnel, N = 1 to 9 |
| `ui/i-<name>.png` | 32 px (48 px for abilities) | Icons |
| `og.jpg` | 1200x630 | Link preview, `tools/make_og.js` |

`<id>-16.png` files are unused. An outfit is `<hero>-<outfit>` with the same four files, plus a row in `OUTFITS`.

- **New sheet:** put `<name>-front.png` and `-side.png` (256x256, transparent, feet on row 253) in `art/src/`, add joints to `RIGS` in `tools/rig_new.py`, run it.
- **New portrait:** add the id in `tools/make_ui.py` and run it.
- **New scenery:** raise `ART_ZONES` in `js/data.js` and keep `ENDLESS` the same length.
- **App icons:** `python tools/make_icons.py`.
- Add every new file to `sw.js` and bump the version.

Prompt used for Brindle: `anime key visual, cute adult woman miner, upper body portrait, big expressive eyes, soft cel shading, clean lineart, messy orange hair, amber work jacket, holding a small pickaxe, cheerful smile, simple dark background, mobile gacha game character art`. Negative: `pixel art, realistic, 3d, bad hands, extra fingers, text, watermark`.
