Metroidvania Map Sizes - standalone export

Open index.html in Chrome, Edge, Firefox or Safari (double-click it). Everything runs locally; no internet or sign-in needed.
Keep the folder structure intact: index.html loads files from data/ and vendor/.

data/levels.js  - one row per scene or room (all six games)
data/totals.js  - per-game stats
data/geo/       - collision geometry used to draw level and world views (loaded on demand)
vendor/d3.min.js - d3 v7.9.0 (ISC licence)

To host it online, upload the whole folder to any static host (GitHub Pages, Netlify, itch.io).
