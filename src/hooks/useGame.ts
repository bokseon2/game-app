import { useEffect, useReducer } from 'react';
import { createGame, gameReducer, type GameAction, type GameState } from '../game/engine';
import { dropIntervalMs } from '../game/scoring';

const KEY_ACTIONS: Record<string, GameAction> = {
  ArrowLeft: { type: 'move', dx: -1 },
  ArrowRight: { type: 'move', dx: 1 },
  ArrowDown: { type: 'softDrop' },
  ArrowUp: { type: 'rotate', dir: 1 },
  x: { type: 'rotate', dir: 1 },
  X: { type: 'rotate', dir: 1 },
  z: { type: 'rotate', dir: -1 },
  Z: { type: 'rotate', dir: -1 },
  ' ': { type: 'hardDrop' },
  c: { type: 'hold' },
  C: { type: 'hold' },
  Shift: { type: 'hold' },
  p: { type: 'togglePause' },
  P: { type: 'togglePause' },
  Escape: { type: 'togglePause' },
  Enter: { type: 'confirm' },
  r: { type: 'restart' },
  R: { type: 'restart' },
};

// 좌/우/하 이동은 키 반복 입력을 허용하고, 회전/하드 드롭 등은 한 번만 처리한다.
const REPEATABLE = new Set<string>(['ArrowLeft', 'ArrowRight', 'ArrowDown']);

export function useGame() {
  const [state, dispatch] = useReducer(
    (s: GameState, a: GameAction) => gameReducer(s, a),
    undefined,
    () => createGame(),
  );

  useEffect(() => {
    if (state.status !== 'playing') return;
    const id = window.setInterval(() => dispatch({ type: 'tick' }), dropIntervalMs(state.level));
    return () => window.clearInterval(id);
  }, [state.status, state.level]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = KEY_ACTIONS[event.key];
      if (!action) return;
      if (event.repeat && !REPEATABLE.has(event.key)) return;
      event.preventDefault();
      dispatch(action);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return { state, dispatch };
}
