import { Maybe } from 'purify-ts';
import { nextRandom } from './random';
import type { GameState, Point, Status } from './types';

export const samePoint = (a: Point, b: Point): boolean => a.x === b.x && a.y === b.y;

export const occupies = (points: readonly Point[], cell: Point): boolean =>
  points.reduce((found, point) => found || samePoint(point, cell), false);

export const freeCells = (size: number, snake: readonly Point[]): readonly Point[] =>
  Array.from({ length: size * size })
    .map((_, i): Point => ({ x: i % size, y: Math.floor(i / size) }))
    .filter((cell) => !occupies(snake, cell));

/** Losuje jedzenie na wolnym polu. Brak wolnych pól oznacza wygraną. */
export const placeFood = (state: GameState): GameState => {
  const cells = freeCells(state.size, state.snake);
  const [value, seed] = nextRandom(state.seed);
  const food = Maybe.fromNullable(cells[Math.floor(value * cells.length)]);
  const status = food.map((): Status => state.status).orDefault('won');
  return { ...state, food, seed, status };
};
