# Sopiva video studio

Makes 14-second 9:16 scan clips (TikTok, Reels, Shorts) for the Sopiva diabetes carb scanner. Drop barcode photos or fetch random US products from Open Food Facts; each product is graded with the Sopiva rules engine (v0.1 draft) and recorded as an MP4.

- **Site:** `index.html` is the whole tool (scripts, fonts and barcode reader inlined). GitHub Pages serves it from the root of `main`.
- **Source:** `src/`. Edit there, then rebuild: `cd src && npm install && python3 build.py`, which rewrites `../index.html`.
- **Data and photos:** Open Food Facts contributors (data ODbL, photos CC BY-SA). Each clip that uses them carries a small credit line.
- **Music:** generated in code; free to use.
- **Best in:** Chrome 126+ or Safari on a Mac (MP4 recording). Keep the tab in front while it records.
