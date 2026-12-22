const STORAGE_KEY = 'tetris-high-score';

export function loadHighScore(): number {
  try {
    const value = Number(window.localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(score));
  } catch {
    // 저장소를 사용할 수 없는 환경(시크릿 모드 등)에서는 무시한다.
  }
}
