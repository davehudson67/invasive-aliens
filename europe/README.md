# Hold the line

The strategic, Europe-wide version: one real species a week, one turn a day, a daily leaderboard and a two-player versus mode. Lives at `/europe/`, separate from the daily game; shares its species data, coastline, artwork and player identity.

- Build: `cd europe && python3 build.py` (writes `index.html`, and the rules alone to `/tmp/rules.js`; `build.py rules` writes only the rules)
- Rules: `src/engine.js`. Arrows are certain; a hitch-hiker reaches one of two marked cities. Nothing else is random, and everyone in a week plays the same outbreak.
- Weeks: same calendar and species order as the daily game. Missed days can be caught up until Sunday.
- Years: a week from a documented first record (`entry.real`) runs evenly from that year to the current one. Once a species' real starts run out, its next week is a made-up scenario, labelled on the story page, the species bar and the result, with plain "Year 1" to "Year 7". The game spreads further than the species really has, and says so.
- Versus: the invader's plan is what the defender sees as arrows. The invader wins above `PAR` damage. Both browsers replay the same list of turns.
- Online (project Sentinel Gardens, migrations `hold_the_line_v1`, `hold_the_line_reminders_career`): `hl_daily`, `hl_matches`; functions `hl_post_day`, `hl_board`, `hl_match_*`. Row level security on, no direct access. A day's first result stands. Points are 10 x damage prevented that night, plus 9 to 0 for finishing order, which only splits ties.
- A defender who reads the network traffic could see which ? city is the bluff. Fine for friends, not for prizes.
- Each morning: a photo check (right answer: 1 budget) and, from Tuesday, a dilemma (`DIL`), the same for everyone that week. In bot runs dilemmas move scores by 1 to 4 points.
- Career: honorary ranks, badges and species faced. Kept in the browser and backed up in `hl_careers`; the transfer code is the player's id and secret.
- Reminders: `sw.js` has its own scope (`/europe/`), so its subscriptions are separate from the daily game's. Stored in `ia_push` with `app='htl'`; `hl_push_due` picks who is due and adds their place this week. The edge function `ia-push-daily` sends both games' reminders.
- Bots: `cat /tmp/rules.js bots.js > /tmp/b.js && node /tmp/b.js 6 m` (`d` for duels; a fifth argument `off`, `rand` or `best` sets how dilemmas are answered). 1 Jan 2027, % of damage prevented over 10 species, 6 runs each: random 34, cheapest first 36, steady 48, expert 61, planner 66. Measured without dilemmas. Leaning on one investment (3 runs): checks 59, networks 63, bases 65.
