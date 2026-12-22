import { fillQueue, type RandomFn } from './bag';
import {
  clearFullRows,
  collides,
  COLS,
  createBoard,
  ghostY,
  lockPiece,
  type ActivePiece,
  type Board,
} from './board';
import {
  HARD_DROP_POINTS,
  levelForLines,
  lineClearScore,
  SOFT_DROP_POINTS,
} from './scoring';
import { getShape, type PieceType } from './tetromino';

export type Status = 'ready' | 'playing' | 'paused' | 'over';

export interface GameState {
  board: Board;
  active: ActivePiece;
  queue: PieceType[];
  hold: PieceType | null;
  canHold: boolean;
  score: number;
  lines: number;
  level: number;
  status: Status;
}

export type GameAction =
  | { type: 'confirm' }
  | { type: 'restart' }
  | { type: 'togglePause' }
  | { type: 'move'; dx: -1 | 1 }
  | { type: 'rotate'; dir: 1 | -1 }
  | { type: 'softDrop' }
  | { type: 'hardDrop' }
  | { type: 'hold' }
  | { type: 'tick' };

// 회전 시 벽/블록에 막히면 좌우로 밀어서 회전을 시도한다.
const KICK_OFFSETS = [0, -1, 1, -2, 2];

function spawnPiece(type: PieceType): ActivePiece {
  const width = getShape(type, 0)[0].length;
  return { type, rotation: 0, x: Math.floor((COLS - width) / 2), y: 0 };
}

export function createGame(random: RandomFn = Math.random): GameState {
  const [type, ...rest] = fillQueue([], random);
  return {
    board: createBoard(),
    active: spawnPiece(type),
    queue: fillQueue(rest, random),
    hold: null,
    canHold: true,
    score: 0,
    lines: 0,
    level: 1,
    status: 'ready',
  };
}

function takeNext(queue: PieceType[], random: RandomFn): [PieceType, PieceType[]] {
  const filled = fillQueue(queue, random);
  return [filled[0], fillQueue(filled.slice(1), random)];
}

// 새 블록을 생성 위치에 놓는다. 생성 위치가 막혀 있으면 게임 오버.
function placeActive(state: GameState, type: PieceType, canHold: boolean): GameState {
  const active = spawnPiece(type);
  return {
    ...state,
    active,
    canHold,
    status: collides(state.board, active) ? 'over' : state.status,
  };
}

function lockAndSpawn(state: GameState, random: RandomFn): GameState {
  const { board, cleared } = clearFullRows(lockPiece(state.board, state.active));
  const lines = state.lines + cleared;
  const [type, queue] = takeNext(state.queue, random);
  return placeActive(
    {
      ...state,
      board,
      lines,
      level: levelForLines(lines),
      score: state.score + lineClearScore(cleared, state.level),
      queue,
    },
    type,
    true,
  );
}

function stepDown(state: GameState): ActivePiece | null {
  const down = { ...state.active, y: state.active.y + 1 };
  return collides(state.board, down) ? null : down;
}

export function gameReducer(
  state: GameState,
  action: GameAction,
  random: RandomFn = Math.random,
): GameState {
  switch (action.type) {
    case 'confirm':
      if (state.status === 'ready') return { ...state, status: 'playing' };
      if (state.status === 'over') return { ...createGame(random), status: 'playing' };
      return state;
    case 'restart':
      return { ...createGame(random), status: 'playing' };
    case 'togglePause':
      if (state.status === 'playing') return { ...state, status: 'paused' };
      if (state.status === 'paused') return { ...state, status: 'playing' };
      return state;
    default:
      break;
  }

  if (state.status !== 'playing') return state;

  switch (action.type) {
    case 'move': {
      const moved = { ...state.active, x: state.active.x + action.dx };
      return collides(state.board, moved) ? state : { ...state, active: moved };
    }
    case 'rotate': {
      const rotation = (((state.active.rotation + action.dir) % 4) + 4) % 4;
      for (const offset of KICK_OFFSETS) {
        const candidate = { ...state.active, rotation, x: state.active.x + offset };
        if (!collides(state.board, candidate)) return { ...state, active: candidate };
      }
      return state;
    }
    case 'softDrop': {
      const down = stepDown(state);
      return down ? { ...state, active: down, score: state.score + SOFT_DROP_POINTS } : state;
    }
    case 'hardDrop': {
      const y = ghostY(state.board, state.active);
      const distance = y - state.active.y;
      const dropped = {
        ...state,
        active: { ...state.active, y },
        score: state.score + distance * HARD_DROP_POINTS,
      };
      return lockAndSpawn(dropped, random);
    }
    case 'hold': {
      if (!state.canHold) return state;
      const current = state.active.type;
      if (state.hold === null) {
        const [type, queue] = takeNext(state.queue, random);
        return placeActive({ ...state, hold: current, queue }, type, false);
      }
      return placeActive({ ...state, hold: current }, state.hold, false);
    }
    case 'tick': {
      const down = stepDown(state);
      return down ? { ...state, active: down } : lockAndSpawn(state, random);
    }
  }
  return state;
}
