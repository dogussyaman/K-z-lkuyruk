import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('Next.js parkuru mevcut etapları ve hareket sabitlerini korur', () => {
  const source = read('../features/party/platformer.ts');
  for (const id of ['mantar-vadisi', 'kristal-tunelleri', 'kor-gecidi']) assert.ok(source.includes(id));
  for (const value of ['PLATFORMER_GRAVITY = 0.48', 'PLATFORMER_ACCELERATION = 0.42', 'PLATFORMER_MAX_SPEED = 5.4', 'PLATFORMER_JUMP_SPEED = 10.6']) assert.ok(source.includes(value));
});

test('Phaser istemci tarafında yüklenir ve Expo geçiş doğrulanana kadar korunur', () => {
  const route = read('../src/app/game/kizilkure-parkuru/page.tsx');
  const pkg = JSON.parse(read('../package.json')) as { dependencies: Record<string, string> };
  assert.match(route, /ssr\s*:\s*false/);
  assert.ok(pkg.dependencies.expo);
  assert.ok(pkg.dependencies.phaser);
  assert.ok(pkg.dependencies.next);
});
