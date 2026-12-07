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
```
