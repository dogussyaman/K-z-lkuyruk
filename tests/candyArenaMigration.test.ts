import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const migration = readFileSync(
  new URL('../supabase/migrations/20261203000001_candy_match_arena.sql', import.meta.url),
  'utf8',
);

test('Candy Arena migration keeps private state and explicit RPCs', () => {
  assert.match(migration, /candy_match_arena/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS kizilkuyruk_private\.candy_players/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS kizilkuyruk_private\.candy_move_events/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS kizilkuyruk_private\.candy_ability_events/);
  assert.match(migration, /public\.candy_start_secure/);
  assert.match(migration, /public\.candy_move_secure/);
  assert.match(migration, /public\.candy_ability_secure/);
  assert.match(migration, /public\.candy_state_secure/);
  assert.match(migration, /v_done=v_total/);
  assert.match(migration, /phase='game_over'/);
  assert.match(migration, /winner_ids=coalesce\(v_winners/);
  assert.match(migration, /Rakip yeteneği nedeniyle hamlelerin/);
  assert.match(migration, /shieldUntil/);
  assert.match(migration, /REVOKE ALL ON kizilkuyruk_private\.candy_players/);
});

test('Candy Arena migration does not grant private table access', () => {
  assert.doesNotMatch(migration, /GRANT (ALL|SELECT|INSERT|UPDATE|DELETE)[^\n]*candy_players/);
  assert.match(migration, /TO authenticated/);
});


test('Candy Arena advances host-side finalization even after the host clears level ten', () => {
  assert.match(migration, /next\.mode==='candy_match_arena' && next\.isHost/);
});
