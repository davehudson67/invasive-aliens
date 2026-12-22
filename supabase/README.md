# Supabase setup

Applied to the Sentinel Gardens project (`chaxbmdyvbzmzrlbbrfy`) as migrations `invasive_aliens_game_v1` and `invasive_aliens_delete_me`.

Everything is prefixed `ia_` and kept separate from WildWatch. It does not use Supabase Auth: players are identified by a random ID and a secret (stored as a bcrypt hash). All tables have row level security on and no policies, so the API cannot read or write them directly. The game only calls these `SECURITY DEFINER` functions:

| Function | Purpose |
| --- | --- |
| `ia_register(nick)` | Create a player; returns id and secret once |
| `ia_set_nick` | Change nickname (sanitised, max 20 characters) |
| `ia_post_score`, `ia_board` | Weekly leaderboard |
| `ia_post_ghost`, `ia_get_ghosts` | Ghost challenges |
| `ia_match_create`, `ia_match_join`, `ia_match_get`, `ia_match_submit` | Friend matches, with turn order enforced |
| `ia_save_career`, `ia_load_career` | Career backup and device transfer |
| `ia_log` | Privacy-minimal play events (whitelisted kinds, size-limited) |
| `ia_delete_me` | Delete a player and all their data |

Useful queries for the playtest (run in the SQL editor):

```sql
select count(*) players, count(*) filter (where last_seen > now() - interval '7 days') active_7d from ia_players;
select kind, count(*) from ia_events group by 1 order by 2 desc;
select wk, role, rating, count(*) from ia_scores where done group by 1,2,3 order by 1,2,4 desc;

-- Active time per turn (seconds of interaction, gaps over 60 s ignored), weekly games only
select data->>'role' role, count(*) turns, percentile_cont(.5) within group (order by (data->>'secs')::int) median_secs,
       avg((data->>'acts')::int) mean_actions from ia_events where kind='turn' and data->>'kind'='week' group by 1;

-- Which dilemma option people pick (0 = first, 1 = second), by turn
select data->>'role' role, (data->>'turn')::int turn, data->>'dl' choice, count(*) from ia_events
 where kind='turn' and data->>'kind'='week' group by 1,2,3 order by 1,2,3;

-- Photo ID check: how often managers get it right
select count(*) checks, round(avg((data->>'id')::int)*100) pct_right from ia_events where kind='turn' and data->>'id' is not null;

-- Return visits: how many different days each player opened the game in a week, and the spread
select days, count(*) players from (select player_id, count(distinct (data->>'dow')) days from ia_events
 where kind='start' and (data->>'wk')::int = 2 group by 1) d group by 1 order by 1;
```

## Daily reminders (web push)

- `ia_push`: one row per device that turned reminders on (push endpoint and keys, chosen hour, time zone, last day sent). Deleted with the player.
- `ia_push_save` / `ia_push_delete`: called by the game with the player's id and secret.
- Edge function `ia-push-daily`: sends to everyone whose chosen hour has come in their time zone (up to 2 hours late), once a day, skipping players who already ended a turn that day. Endpoints the push service reports as gone (404/410) are removed.
- Schedule: pg_cron job `ia-push-daily`, every 15 minutes, calls the function with the scheduler secret.
- Secrets live in Supabase Vault: `ia_vapid_private`, `ia_vapid_public`, `ia_cron_secret`. Only the service role can read them (`ia_push_config`). The public key is also in `src/ui.js` (`VAPID`); if you ever rotate the keys, update both and every player has to turn reminders on again.

```sql
-- How many players have reminders on, and at what hours
select hour, count(*) from ia_push group by 1 order by 1;
-- Recent scheduler runs
select id, status_code, left(content,120) from net._http_response order by id desc limit 10;
```

## Daily leaderboard

- `ia_daily`: one row per player, week, role and turn. `v` is hexes saved compared with the unchecked spread (manager) or hexes taken (invader), after that turn. Everyone in a week plays the same outbreak, so the race is fair.
- `ia_post_day`: posted by the game after each weekly turn (checks the player's secret and that the numbers are in range).
- `ia_day_board(wk, role, turn, id)`: total players, your rank and score, how many you beat, the top 5 and a 10-bin histogram.

```sql
-- How many players finished each day this week, and the spread of scores
select turn, role, count(*), min(v), round(avg(v),1) avg, max(v) from ia_daily where wk=2 group by 1,2 order by 1,2;
```

### Points league (`ia_league`)

`ia_league(wk, turn, role, id, today)` ranks every player with no shared places. `turn` null = whole week, `role` null = both sides added together.

- Per finished turn: 50 for playing, plus 40 x hexes saved + 3 x removals, max 6 (manager) or 10 x hexes taken (invader), plus 9 to 0 for the order players finished in (`first_at`, server clock). The order bonus and removals can only split equal results, never beat a better one.
- The 40/10 weights come from bot runs: a good invader's daily count is about four times a good manager's hexes saved.
- Remaining ties go to whoever finished first. It also returns movement since the previous day and who has yet to play today.
- `ia_day_board` is only kept for old cached copies of the game.
