Metroidvania Map Sizes — standalone export

Open index.html in any modern browser (double-click works; no server or internet needed).

  index.html      the page
  lib/            d3 v7 (ISC license, see d3-LICENSE.txt), a small runtime (dash.js) and theme.css
  data/           the datasets as script files, loaded on demand (level geometry is ~45 MB in total)

If a browser blocks local scripts, serve the folder instead:  python3 -m http.server  (then open http://localhost:8000)
