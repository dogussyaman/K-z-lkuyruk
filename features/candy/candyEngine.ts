export type Candy = 0 | 1 | 2 | 3 | 4;
export type CandyBoard = Candy[][];

export interface CandyLevel {
  level: number;
  targetScore: number;
  seconds: number;
  colors: number;
  bombPenalty: number;
}

export const CANDY_LEVELS: readonly CandyLevel[] = Object.freeze(
  Array.from({ length: 10 }, (_, index) => {
    const level = index + 1;
    return {
      level,
      targetScore: 900 + index * 650,
      seconds: 120,
      colors: Math.min(5, 4 + Math.ceil(level / 4)),
      bombPenalty: Math.floor(index / 3),
    };
  }),
);

export function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (1664525 * value + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

export function findMatches(board: CandyBoard): Array<{ row: number; col: number }> {
  const matches = new Map<string, { row: number; col: number }>();
  for (let row = 0; row < board.length; row++) {
    let runStart = 0;
    for (let col = 1; col <= board[row].length; col++) {
      if (col < board[row].length && board[row][col] === board[row][runStart]) continue;
      if (col - runStart >= 3) {
        for (let c = runStart; c < col; c++) matches.set(`${row}:${c}`, { row, col: c });
      }
      runStart = col;
    }
  }
  for (let col = 0; col < (board[0]?.length ?? 0); col++) {
    let runStart = 0;
    for (let row = 1; row <= board.length; row++) {
      if (row < board.length && board[row][col] === board[runStart][col]) continue;
      if (row - runStart >= 3) {
        for (let r = runStart; r < row; r++) matches.set(`${r}:${col}`, { row: r, col });
      }
      runStart = row;
    }
  }
  return [...matches.values()];
}

export function hasPossibleMove(board: CandyBoard): boolean {
  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const nextRow = row + dr;
        const nextCol = col + dc;
        if (nextRow >= board.length || nextCol >= board[row].length) continue;
        const swapped = board.map((line) => [...line]);
        [swapped[row][col], swapped[nextRow][nextCol]] = [swapped[nextRow][nextCol], swapped[row][col]];
        if (findMatches(swapped).length) return true;
      }
    }
  }
  return false;
}

export function generateBoard(size = 8, candyColors = 5, seed = 1): CandyBoard {
  const random = seededRandom(seed);
  const board: CandyBoard = Array.from({ length: size }, () => Array<Candy>(size).fill(0));
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const blocked = new Set<Candy>();
      if (col >= 2 && board[row][col - 1] === board[row][col - 2]) blocked.add(board[row][col - 1]);
      if (row >= 2 && board[row - 1][col] === board[row - 2][col]) blocked.add(board[row - 1][col]);
      const choices = Array.from({ length: candyColors }, (_, value) => value as Candy).filter((value) => !blocked.has(value));
      board[row][col] = choices[Math.floor(random() * choices.length)] ?? 0;
    }
  }
  if (!hasPossibleMove(board)) {
    board[0][0] = ((board[0][1] + 1) % candyColors) as Candy;
  }
  return board;
}

export function swapBoard(board: CandyBoard, from: [number, number], to: [number, number]): CandyBoard {
  const [fromRow, fromCol] = from;
  const [toRow, toCol] = to;
  if (Math.abs(fromRow - toRow) + Math.abs(fromCol - toCol) !== 1) return board;
  const next = board.map((line) => [...line]);
  [next[fromRow][fromCol], next[toRow][toCol]] = [next[toRow][toCol], next[fromRow][fromCol]];
  return next;
}

export function resolveCascade(
  initialBoard: CandyBoard,
  candyColors = 5,
  seed = 1,
): { board: CandyBoard; cleared: number; cascades: number; points: number } {
  let board = initialBoard.map((line) => [...line]);
  let randomSeed = seed;
  let random = seededRandom(randomSeed);
  let cleared = 0;
  let cascades = 0;
  while (true) {
    const matches = findMatches(board);
    if (!matches.length) break;
    cascades++;
    cleared += matches.length;
    for (const { row, col } of matches) board[row][col] = -1 as Candy;
    for (let col = 0; col < board[0].length; col++) {
      const remaining = board.map((line) => line[col]).filter((value) => value !== (-1 as Candy)).reverse();
      for (let row = board.length - 1; row >= 0; row--) {
        board[row][col] = remaining[board.length - 1 - row] ?? (Math.floor(random() * candyColors) as Candy);
      }
    }
  }
  if (!hasPossibleMove(board)) {
    randomSeed = (randomSeed + 1) >>> 0;
    random = seededRandom(randomSeed);
    board = generateBoard(board.length, candyColors, randomSeed);
  }
  const points = cleared * 100 + Math.max(0, cascades - 1) * 250;
  return { board, cleared, cascades, points };
}
