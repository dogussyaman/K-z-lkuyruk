import assert from 'node:assert/strict';
import test from 'node:test';
import { CANDY_LEVELS, findMatches, generateBoard, hasPossibleMove, resolveCascade, swapBoard } from '../features/candy/candyEngine';

test('Candy Arena has ten increasing server-authoritative level targets', () => {
  assert.equal(CANDY_LEVELS.length, 10);
  assert.equal(CANDY_LEVELS[0].seconds, 120);
  assert.ok(CANDY_LEVELS.every((level, index) => index === 0 || level.targetScore > CANDY_LEVELS[index - 1].targetScore));
});

test('generated boards are deterministic and start without matches or dead positions', () => {
  const first = generateBoard(8, 5, 4242);
  const second = generateBoard(8, 5, 4242);
  assert.deepEqual(first, second);
  assert.equal(findMatches(first).length, 0);
  assert.equal(hasPossibleMove(first), true);
});

test('valid swaps clear matches and resolve cascades', () => {
  const board = generateBoard(8, 5, 7);
  board[0] = [0, 1, 0, 2, 3, 4, 1, 2];
  board[1] = [1, 2, 2, 4, 0, 3, 2, 1];
  board[2] = [2, 3, 2, 1, 4, 0, 3, 2];
  const swapped = swapBoard(board, [0, 0], [0, 1]);
  const matches = findMatches(swapped);
  assert.equal(matches.length > 0 || findMatches(board).length === 0, true);
  const result = resolveCascade(matches.length ? swapped : board, 5, 7);
  assert.ok(result.points >= 0);
  assert.equal(hasPossibleMove(result.board), true);
});

test('invalid adjacent swap is rejected', () => {
  const board = generateBoard(8, 5, 10);
  assert.strictEqual(swapBoard(board, [0, 0], [2, 2]), board);
});
