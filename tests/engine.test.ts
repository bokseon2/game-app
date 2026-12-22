import { describe, expect, it } from 'vitest';
import { createBag } from '../src/game/bag';
import { clearFullRows, collides, COLS, createBoard, ghostY, ROWS, type Cell } from '../src/game/board';
import { createGame, gameReducer, type GameState } from '../src/game/engine';
import { PIECE_TYPES } from '../src/game/tetromino';

const playing = (overrides: Partial<GameState>): GameState => ({
  ...createGame(() => 0.5),
  status: 'playing',
  ...overrides,
});

describe('board', () => {
  it('벽과 바닥에서 충돌을 감지한다', () => {
    expect(collides(createBoard(), { type: 'I', rotation: 0, x: -1, y: 5 })).toBe(true);
    expect(collides(createBoard(), { type: 'I', rotation: 0, x: 0, y: 5 })).toBe(false);
    expect(collides(createBoard(), { type: 'O', rotation: 0, x: 0, y: ROWS - 1 })).toBe(true);
  });

  it('쌓인 블록 위에서 멈추는 고스트 위치를 계산한다', () => {
    const board = createBoard();
    board[10][0] = 'T';
    expect(ghostY(board, { type: 'O', rotation: 0, x: 0, y: 0 })).toBe(8);
  });

  it('가득 찬 줄만 제거하고 남은 줄을 아래로 내린다', () => {
    const board = createBoard();
    board[ROWS - 1] = Array.from({ length: COLS }, () => 'L' as Cell);
    board[ROWS - 2][0] = 'T';
    const result = clearFullRows(board);
    expect(result.cleared).toBe(1);
    expect(result.board[ROWS - 1][0]).toBe('T');
  });
});

describe('gameReducer', () => {
  it('하드 드롭은 이동 거리만큼 점수를 주고 블록을 고정한다', () => {
    const state = playing({ active: { type: 'O', rotation: 0, x: 0, y: 0 } });
    const next = gameReducer(state, { type: 'hardDrop' }, () => 0.5);
    expect(next.score).toBe((ROWS - 2) * 2);
    expect(next.board[ROWS - 1][0]).toBe('O');
    expect(next.active.y).toBe(0);
  });

  it('줄을 제거하면 현재 레벨에 맞는 점수를 더한다', () => {
    const board = createBoard();
    board[ROWS - 1] = Array.from({ length: COLS }, (_, c): Cell => (c < 6 ? 'L' : null));
    const state = playing({ board, active: { type: 'I', rotation: 0, x: 6, y: 0 }, level: 1 });
    const next = gameReducer(state, { type: 'hardDrop' }, () => 0.5);
    expect(next.lines).toBe(1);
    expect(next.score).toBe((ROWS - 2) * 2 + 100);
    expect(next.board[ROWS - 1].every((cell) => cell === null)).toBe(true);
  });

  it('새 블록이 생성 위치에서 막히면 게임 오버가 된다', () => {
    const board = createBoard();
    for (let r = 0; r < 2; r++) {
      board[r] = board[r].map((_, c): Cell => (c < COLS - 1 ? 'O' : null));
    }
    const state = playing({ board, active: { type: 'O', rotation: 0, x: 0, y: ROWS - 4 } });
    const next = gameReducer(state, { type: 'hardDrop' }, () => 0.5);
    expect(next.status).toBe('over');
  });
});

describe('createBag (7-bag)', () => {
  it('7종 블록이 한 묶음에 각각 한 번씩 등장한다', () => {
    const bag = createBag(() => 0.3);
    expect([...bag].sort()).toEqual([...PIECE_TYPES].sort());
  });
});
