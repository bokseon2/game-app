import { PIECE_TYPES, type PieceType } from './tetromino';

export type RandomFn = () => number;

// 7종 블록을 한 묶음으로 섞어 반환한다 (7-bag 방식).
export function createBag(random: RandomFn = Math.random): PieceType[] {
  const bag = [...PIECE_TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

// 다음 블록 미리보기를 위해 큐에 항상 최소 2개 이상의 블록을 유지한다.
export function fillQueue(queue: PieceType[], random: RandomFn = Math.random): PieceType[] {
  const result = [...queue];
  while (result.length < 2) {
    result.push(...createBag(random));
  }
  return result;
}
