import type { CSSProperties } from 'react';
import { HIDDEN_ROWS, ghostY, VISIBLE_ROWS, type ActivePiece, type Board } from '../game/board';
import { getShape, PIECE_COLORS } from '../game/tetromino';

interface BoardViewProps {
  board: Board;
  active: ActivePiece;
  overlay?: string;
}

interface DisplayCell {
  color: string | null;
  ghost: boolean;
}

export function BoardView({ board, active, overlay }: BoardViewProps) {
  const cells: DisplayCell[][] = board
    .slice(HIDDEN_ROWS)
    .map((row) => row.map((cell) => ({ color: cell ? PIECE_COLORS[cell] : null, ghost: false })));

  const shadowY = ghostY(board, active);
  const place = (y: number, ghost: boolean) => {
    const shape = getShape(active.type, active.rotation);
    shape.forEach((row, r) =>
      row.forEach((on, c) => {
        const by = y + r - HIDDEN_ROWS;
        const bx = active.x + c;
        if (!on || by < 0 || by >= VISIBLE_ROWS) return;
        if (ghost) {
          if (cells[by][bx].color === null) cells[by][bx] = { color: null, ghost: true };
        } else {
          cells[by][bx] = { color: PIECE_COLORS[active.type], ghost: false };
        }
      }),
    );
  };
  place(shadowY, true);
  place(active.y, false);

  return (
    <div className="board" role="grid" aria-label="테트리스 보드">
      {cells.map((row, r) =>
        row.map((cell, c) => (
          <div
            key={`${r}-${c}`}
            className={`cell${cell.ghost ? ' ghost' : ''}`}
            style={cell.color ? ({ '--cell-color': cell.color } as CSSProperties) : undefined}
          >
            {cell.color && <span className="block" />}
          </div>
        )),
      )}
      {overlay && <div className="overlay">{overlay}</div>}
    </div>
  );
}
