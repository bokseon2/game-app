export const PIECE_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'] as const;

export type PieceType = (typeof PIECE_TYPES)[number];

export type Shape = number[][];

const BASE_SHAPES: Record<PieceType, Shape> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

export const PIECE_COLORS: Record<PieceType, string> = {
  I: '#22d3ee',
  O: '#facc15',
  T: '#a855f7',
  S: '#22c55e',
  Z: '#ef4444',
  J: '#3b82f6',
  L: '#f97316',
};

function rotateClockwise(shape: Shape): Shape {
  const n = shape.length;
  return shape.map((_, r) => shape.map((_, c) => shape[n - 1 - c][r]));
}

// 회전 상태 4개(0~3)를 미리 계산해 둔다.
const ROTATIONS: Record<PieceType, Shape[]> = Object.fromEntries(
  PIECE_TYPES.map((type) => {
    const states: Shape[] = [BASE_SHAPES[type]];
    for (let i = 1; i < 4; i++) {
      states.push(rotateClockwise(states[i - 1]));
    }
    return [type, states];
  }),
) as Record<PieceType, Shape[]>;

export function getShape(type: PieceType, rotation: number): Shape {
  return ROTATIONS[type][((rotation % 4) + 4) % 4];
}
