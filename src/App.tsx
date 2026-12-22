import { useEffect, useState } from 'react';
import { BoardView } from './components/Board';
import { Preview } from './components/Preview';
import { useGame } from './hooks/useGame';
import { loadHighScore, saveHighScore } from './storage/highScore';

const OVERLAY_TEXT = {
  ready: 'Enter를 눌러 시작',
  paused: '일시정지\nP 또는 Esc로 재개',
  over: '게임 오버\nEnter 또는 R로 다시 시작',
} as const;

const CONTROLS = [
  ['← →', '이동'],
  ['↓', '소프트 드롭'],
  ['Space', '하드 드롭'],
  ['↑ / X', '시계 방향 회전'],
  ['Z', '반시계 방향 회전'],
  ['C / Shift', '홀드'],
  ['P / Esc', '일시정지'],
  ['R', '재시작'],
];

export default function App() {
  const { state } = useGame();
  const [highScore, setHighScore] = useState(loadHighScore);

  useEffect(() => {
    if (state.status === 'over' && state.score > highScore) {
      setHighScore(state.score);
      saveHighScore(state.score);
    }
  }, [state.status, state.score, highScore]);

  const overlay = state.status === 'playing' ? undefined : OVERLAY_TEXT[state.status];

  return (
    <main className="game">
      <BoardView board={state.board} active={state.active} overlay={overlay} />

      <aside className="side">
        <Preview label="NEXT" type={state.queue[0]} />
        <Preview label="HOLD" type={state.hold} />

        <section className="panel stats">
          <dl>
            <dt>점수</dt>
            <dd>{state.score.toLocaleString()}</dd>
            <dt>최고 점수</dt>
            <dd>{Math.max(highScore, state.score).toLocaleString()}</dd>
            <dt>레벨</dt>
            <dd>{state.level}</dd>
            <dt>줄</dt>
            <dd>{state.lines}</dd>
          </dl>
        </section>

        <section className="panel controls">
          <h2>조작법</h2>
          <ul>
            {CONTROLS.map(([key, desc]) => (
              <li key={key}>
                <kbd>{key}</kbd>
                <span>{desc}</span>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </main>
  );
}
