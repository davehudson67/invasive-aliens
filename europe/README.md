# Hold the line

The strategic, Europe-wide version: one real species a week, one turn a day, a daily leaderboard and a two-player versus mode. Lives at `/europe/`, separate from the daily game; shares its species data, coastline, artwork and player identity.

- Build: `cd europe && python3 build.py` (writes `index.html`, and the rules alone to `/tmp/rules.js`; `build.py rules` writes only the rules)
- Rules: `src/engine.js`. Arrows are certain; a hitch-hiker reaches one of two marked cities. Nothing else is random, and everyone in a week plays the same outbreak.
- Weeks: same calendar and species order as the daily game. Missed days can be caught up until Sunday.
- Years: each day stands for the time the species needs to spread that far (`YPD`), from the published speeds in `../src/species.js`. Ragweed, knotweed and the New Zealand flatworm have no published speed, so theirs is an estimate and the game says so.
- Versus: the invader's plan is what the defender sees as arrows. The invader wins above `PAR` damage. Both browsers replay the same list of turns.
- Online (project Sentinel Gardens, migration `hold_the_line_v1`): `hl_daily`, `hl_matches`; functions `hl_post_day`, `hl_board`, `hl_match_*`. Row level security on, no direct access. A day's first result stands. Points are 10 x damage prevented that night, plus 9 to 0 for finishing order, which only splits ties.
- A defender who reads the network traffic could see which ? city is the bluff. Fine for friends, not for prizes.
- Bots: `cat /tmp/rules.js bots.js > /tmp/b.js && node /tmp/b.js 6 m` (`d` for duels). 1 Jan 2027, % of damage prevented over 10 species, 6 runs each: random 34, cheapest first 36, steady 48, expert 61, planner 66. Leaning on one investment (3 runs): checks 59, networks 63, bases 65.
