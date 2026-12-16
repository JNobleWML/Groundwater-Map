# Site code layout

`index.html` holds the page markup only. Styles are in `css/app.css`; the app script is split into six parts in `js/`, loaded in order as classic scripts. They share one global scope, so a part can use anything declared in an earlier part, and functions in any part can call each other at run time.

| File | What it holds |
|---|---|
| `1-core.js` | Map set-up, depth model sheets and decoding, sampling, the site query and SSE check |
| `2-report.js` | Report window shell and the groundwater, desktop study and SSE report builders |
| `3-ui.js` | Roads and watercourses, search, boot, panel and layer-menu wiring |
| `4-layers.js` | SLIP overlay catalogue (`OVL`, `SWL`), the desktop-study query list (`QL`), study builder and interpretation rules |
| `5-panel.js` | View switching, the point panel, identify, key findings, abandoned mine features |
| `6-extras.js` | Layer source/licence info, welcome examples, presets, layer search, imagery and historical maps, mine footprints, then start-up |

When a part changes, bump the `?v=` number on its `<script>` or `<link>` tag in `index.html` so browsers fetch the new copy.

`tools/check_layers.py` reads these files and checks every SLIP layer id they use; `.github/workflows/layer-check.yml` runs it nightly.
