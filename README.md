# Invasive Aliens

A daily web game about invasive alien species in Europe, made for the OneSTOP project (EU Horizon, funded by the European Union).

Each week a real invasive species arrives somewhere in Europe. Players take one turn a day, Monday to Sunday, as the manager trying to stop it, as the invader trying to spread it, or both. New players start with a short training round on a made-up species.

## Play

Once GitHub Pages is enabled, the game is at `https://davehudson67.github.io/invasive-aliens/`. It can be installed to a phone's home screen (Add to Home Screen) and works offline.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html` | The built game. Do not edit by hand. |
| `src/logic.js` | Game engine: spread, detection, events, scoring. No browser code. |
| `src/ui.js` | Interface, career, leaderboard and match code. |
| `src/species.js` | Species parameters, facts and introduction points. |
| `src/geo.js` | Hex map of Europe: coastline, biomes, rivers, cities. |
| `src/head.html`, `src/body.html`, `src/sheet.css.html` | Page markup, styles and SVG art. |
| `tools/bots.js` | Bot players used to test balance. |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installable app and offline support. |

## Build

```bash
python3 build.py            # writes index.html from src/
```

To run the balance bots (Node 18+), build the logic block and append the bots:

```bash
python3 - <<'EOF'
s=open('src/logic.js').read().replace('/*SPECIES*/',open('src/species.js').read())
g=open('src/geo.js').read();g=g[g.index('//GEO-START'):g.index('//GEO-END')+9]
open('/tmp/logic.js','w').write(g+'\n'+s[:s.index('//LOGIC-END')]+'//LOGIC-END\n')
EOF
cat /tmp/logic.js tools/bots.js > /tmp/bots_run.js && node /tmp/bots_run.js 60
```

## Status

- Shared features (leaderboard, ghost challenges, friend matches, career backup, play events) use Supabase: the `ia_` tables and functions in the Sentinel Gardens project (EU, Frankfurt). See `supabase/`.
- Players are anonymous: a random ID and secret stored on their device, plus a nickname. No Supabase Auth, email or location. Tables are closed to direct access; the game calls `ia_*` functions that check the player's secret. Players can delete their data from the career screen.
- Without a connection the weekly game still plays; shared features switch off.
- Species parameters are being checked against published studies (see the OneSTOP evidence document).
- PlantAlert and flatworm app links are placeholders pointing to the OneSTOP site.
