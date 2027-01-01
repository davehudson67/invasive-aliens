# Hold the line (prototype)

A more strategic, manager-only version: three real species at different stages, one small budget, seven days, all of Europe on one screen. Separate from the daily game; shares its species data, coastline and artwork.

- Build: `cd europe && python3 build.py` (writes `index.html`, and the rules alone to `/tmp/rules.js`)
- Rules: `src/engine.js`. Arrows are certain; hitch-hikers reach one of two marked cities. Nothing else is random, and everyone gets the same week.
- Bots: `cat /tmp/rules.js bots.js > /tmp/b.js && node /tmp/b.js 6`. % of damage prevented, 6 runs per scenario (1 Jan 2027): random play 22-33, clear the cheapest first 44-51, planning ahead 73-75; checks, networks or bases alone 66-75.
