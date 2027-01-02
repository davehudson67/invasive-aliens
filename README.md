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
| `tools/front.js` | Measures each species' simulated range expansion (km a year), to check it against the literature. |
| `tools/calib.js` | Sets each species' win thresholds from bot runs. |
| `tools/dilemmas.js`, `tools/idcheck.js` | Check that dilemma choices and the ID check don't unbalance the game. |
| `tools/griis_keys.tsv` | GBIF dataset keys of the European GRIIS country checklists. |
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
cat /tmp/logic.js tools/front.js > /tmp/front.js && node /tmp/front.js 200
```

## Status

- Shared features (leaderboard, ghost challenges, friend matches, career backup, play events) use Supabase: the `ia_` tables and functions in the Sentinel Gardens project (EU, Frankfurt). See `supabase/`.
- Players are anonymous: a random ID and secret stored on their device, plus a nickname. No Supabase Auth, email or location. Tables are closed to direct access; the game calls `ia_*` functions that check the player's secret. Players can delete their data from the career screen.
- Without a connection the weekly game still plays; shared features switch off.
- Species parameters are being checked against published studies (see the OneSTOP evidence document).
- PlantAlert and flatworm app links are placeholders pointing to the OneSTOP site.

## Science behind the numbers

Species values follow the evidence document (spread speed, jumps, detection, control, biome suitability). Turn length is set so the simulated range expansion matches the measured speed: fast spreaders (hornet, tiger mosquito, harlequin, Obama flatworm) run at half a year per turn. Ragweed, knotweed and the New Zealand flatworm have no published speed, so their turn lengths are design choices. Where control rarely works in reality (harlequin, Obama and New Zealand flatworms, raccoon, tiger mosquito), the manager's win thresholds (`mr`) are calibrated per species with the bots, so the science stays honest and the game stays winnable. Each field-guide card shows the sources and a confidence rating, plus the European countries whose GRIIS checklist lists the species (GBIF, December 2026).

## Daily rhythm and the species cycle

Each turn opens with a dilemma (same for every player that day). Managers then get a 20-second photo check: one public report, showing the real species or its native look-alike (cartoons `lk-*` in `src/head.html`, tips in `LOOK` in `src/species.js`). A right answer confirms the population or clears the report. Ending a weekly turn shows a shareable day card.

Ten species rotate weekly, so each comes back every 10 weeks. Each return uses the species' next starting point: documented first records first (each has a `real` year, checked against sources on 2 Jan 2027), then made-up ones, which both games label "Made-up scenario". There are 35 starting points, 24 of them real. Events and dilemmas are reshuffled every week too.

## Luck

Everyone in a week plays the same outbreak: species, start point, spread between neighbouring hexes, events, sites and dilemmas are shared. Each weekly game also gets its own luck number (`lk`), used for the player's own rolls (searches, treatments, dogs, volunteers, traps, photo check), which public reports come in, and where long-distance jumps land. The daily score compares each player with the unchecked spread of their own game, so it stays fair. In bot tests luck moves a score by about ±5 hexes against a 12-hex gap between a good and a random player, and 36 of 40 players end on a different map (7 with fully shared dice). Players aren't shown odds: unusual results get a short 'stroke of luck' or 'bad luck' note, and the day card says when things went their way or didn't.
