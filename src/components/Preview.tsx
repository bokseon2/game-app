import type { CSSProperties } from 'react';
import { getShape, PIECE_COLORS, type PieceType } from '../game/tetromino';

interface PreviewProps {
  label: string;
  type: PieceType | null;
}

const GRID = 4;

export function Preview({ label, type }: PreviewProps) {
  const shape = type ? getShape(type, 0) : null;
  // 블록을 4x4 미리보기 영역 가운데에 배치한다.
  const offsetR = shape ? Math.floor((GRID - shape.length) / 2) : 0;
  const offsetC = shape ? Math.floor((GRID - shape[0].length) / 2) : 0;

  return (
    <div className="panel preview">
      <h2>{label}</h2>
      <div className="preview-grid" aria-label={type ? `${label}: ${type}` : `${label}: 없음`}>
        {Array.from({ length: GRID * GRID }, (_, i) => {
          const r = Math.floor(i / GRID) - offsetR;
          const c = (i % GRID) - offsetC;
          const on = Boolean(shape && shape[r]?.[c]);
          return (
            <div
              key={i}
              className="preview-cell"
              style={on && type ? ({ '--cell-color': PIECE_COLORS[type] } as CSSProperties) : undefined}
            >
              {on && <span className="block" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
