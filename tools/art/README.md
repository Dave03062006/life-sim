# Art tools

Turns the AI-generated source art into the WebP files in `public/art/` and writes `src/styles/art-manifest.json`.

- Needs Python 3 with Pillow and NumPy.
- Put new ChatGPT images in `assets/` with Dave's names (`A3_Boy_Flat.png`, `B_01_Pixel.png`), then run from the repo root:
  `python tools/art/import_assets.py` (copies them in under the game's names), then `python tools/art/build.py`.
- `assets/` and `design/art-source/` are not in git, so the full-size PNGs stay out of the public repo.
