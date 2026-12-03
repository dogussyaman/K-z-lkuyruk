import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { ARCADE_GAME_IDS } from '../features/arcade/catalog';
import { CLASSIC_VARIANTS, FEATURED_GAMES, GAME_MODES } from '../features/game/modes';

const source = readFileSync(resolve(process.cwd(), 'app/game-modes.tsx'), 'utf8');

test('game catalog exposes all nine playable featured games as illustrated cards', () => {
  assert.deepEqual(ARCADE_GAME_IDS, [
    'critical_signal',
    'drawing_chain',
    'kitchen_chaos',
    'pirate_cannon',
    'candy_match_arena',
  ]);
  assert.equal(ARCADE_GAME_IDS.length, 5);
  assert.equal(FEATURED_GAMES.length, 9);
  assert.deepEqual(FEATURED_GAMES.map((mode) => mode.id), [
    'classic',
    ...ARCADE_GAME_IDS,
    'tilki_parkuru',
    'kivilcim_kapisma',
    'kizilkure_parkuru',
  ]);

  for (const mode of FEATURED_GAMES) {
    assert.equal(mode.status, 'active', `${mode.id} must be playable`);
    assert.ok(existsSync(resolve(process.cwd(), `assets/game-modes/${mode.illustrationKey}.jpg`)), `${mode.id} must have a card image`);
  }
  for (const mode of CLASSIC_VARIANTS.filter((candidate) => candidate.status === 'active')) {
    assert.ok(existsSync(resolve(process.cwd(), `assets/game-modes/${mode.illustrationKey}.jpg`)), `${mode.id} must have a card image`);
  }

  assert.match(source, /source=\{gameModeImages\[g\.illustrationKey\]\}/);
  assert.match(source, /<ImageBackground/);
  assert.match(source, /const games = FEATURED_GAMES/);
  assert.match(source, /games\.map/);
  assert.match(source, /pathname: '\/mode-create-room', params: \{ mode: g\.id \}/);
  assert.match(source, /if \(g\.id === 'classic'\) router\.push\('\/create-room'\)/);
});
