export const LINE_SCORES = [0, 100, 300, 500, 800] as const;
export const LINES_PER_LEVEL = 10;
export const SOFT_DROP_POINTS = 1;
export const HARD_DROP_POINTS = 2;

export function levelForLines(lines: number): number {
  return Math.floor(lines / LINES_PER_LEVEL) + 1;
}

export function lineClearScore(cleared: number, level: number): number {
  return LINE_SCORES[cleared] * level;
}

// 레벨이 오를수록 낙하 간격이 줄어들며, 최소 50ms를 유지한다.
export function dropIntervalMs(level: number): number {
  return Math.max(50, 1000 - (level - 1) * 75);
}
