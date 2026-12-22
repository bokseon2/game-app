# 테트리스 웹 앱

브라우저에서 바로 플레이할 수 있는 클래식 테트리스입니다. 자세한 기능 명세는 [spec.md](./spec.md)를 참고하세요.

## 기술 스택

- TypeScript, React 18, Vite
- Vitest (게임 로직 단위 테스트)

## 실행 방법

```bash
npm install
npm run dev      # 개발 서버 실행
npm test         # 단위 테스트
npm run build    # 타입 체크 + 프로덕션 빌드
npm run preview  # 빌드 결과 미리보기
```

## 조작법

| 키 | 동작 |
|----|------|
| ← / → | 좌우 이동 |
| ↓ | 소프트 드롭 |
| Space | 하드 드롭 |
| ↑ / X | 시계 방향 회전 |
| Z | 반시계 방향 회전 |
| C / Shift | 홀드 |
| P / Esc | 일시정지 / 재개 |
| Enter | 시작 (게임 오버 후에는 재시작) |
| R | 재시작 |

최고 점수는 브라우저 localStorage에 저장됩니다.

## 프로젝트 구조

```
src/
├─ game/        # 순수 게임 로직 (렌더링과 무관)
├─ components/  # 보드, 미리보기 UI
├─ hooks/       # 게임 상태 및 키보드/낙하 타이머 훅
├─ storage/     # 최고 점수 저장
└─ App.tsx      # 화면 구성
tests/          # 게임 로직 테스트
```
