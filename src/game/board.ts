import { getShape, type PieceType } from './tetromino';

export const COLS = 10;
export const VISIBLE_ROWS = 20;
// 블록 생성 위치를 위한 보이지 않는 상단 영역
export const HIDDEN_ROWS = 2;
export const ROWS = VISIBLE_ROWS + HIDDEN_ROWS;

export type Cell = PieceType | null;
export type Board = Cell[][];

export interface ActivePiece {
  type: PieceType;
  rotation: number;
  x: number;
  y: number;
}

export function createBoard(): Board {
  return Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill(null));
}

export function collides(board: Board, piece: ActivePiece): boolean {
  const shape = getShape(piece.type, piece.rotation);
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const bx = piece.x + c;
      const by = piece.y + r;
      if (bx < 0 || bx >= COLS || by >= ROWS) return true;
      if (by >= 0 && board[by][bx] !== null) return true;
    }
  }
  return false;
}

// 블록을 보드에 고정한 새 보드를 반환한다 (원본 불변).
export function lockPiece(board: Board, piece: ActivePiece): Board {
  const next = board.map((row) => [...row]);
  const shape = getShape(piece.type, piece.rotation);
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const by = piece.y + r;
      const bx = piece.x + c;
      if (by >= 0 && by < ROWS) next[by][bx] = piece.type;
    }
  }
  return next;
}

export function clearFullRows(board: Board): { board: Board; cleared: number } {
  const remaining = board.filter((row) => row.some((cell) => cell === null));
  const cleared = ROWS - remaining.length;
  const emptyRows = Array.from({ length: cleared }, () => Array<Cell>(COLS).fill(null));
  return { board: [...emptyRows, ...remaining], cleared };
}

// 현재 블록이 하드 드롭 시 도달할 y 좌표
export function ghostY(board: Board, piece: ActivePiece): number {
  let y = piece.y;
  while (!collides(board, { ...piece, y: y + 1 })) y++;
  return y;
}
