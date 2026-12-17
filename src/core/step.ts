import { Just, Left, Right, type Either } from 'purify-ts';
import { occupies, placeFood, samePoint } from './board';
import type { Collision, Direction, GameState, Point, Snake } from './types';

const VECTORS: Readonly<Record<Direction, Point>> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

type Move = Readonly<{ state: GameState; head: Point; eats: boolean }>;

const planMove = (state: GameState): Move => {
  const [current] = state.snake;
  const vector = VECTORS[state.nextDirection];
  const head = { x: current.x + vector.x, y: current.y + vector.y };
  const eats = state.food.map((food) => samePoint(food, head)).orDefault(false);
  return { state, head, eats };
};

/** Segmenty, które zostają: bez jedzenia ogon się przesuwa i zwalnia pole. */
const remainingBody = ({ state, eats }: Move): readonly Point[] =>
  eats ? state.snake : state.snake.slice(0, -1);

const checkWall = (move: Move): Either<Collision, Move> => {
  const { x, y } = move.head;
  const { size } = move.state;
  return x >= 0 && y >= 0 && x < size && y < size ? Right(move) : Left('wall');
};

const checkSelf = (move: Move): Either<Collision, Move> =>
  occupies(remainingBody(move), move.head) ? Left('self') : Right(move);

const moveSnake = (move: Move): Readonly<{ state: GameState; eats: boolean }> => {
  const snake: Snake = [move.head, ...remainingBody(move)];
  return {
    state: { ...move.state, snake, direction: move.state.nextDirection },
    eats: move.eats,
  };
};

const feed = ({ state, eats }: Readonly<{ state: GameState; eats: boolean }>): GameState =>
  eats ? placeFood({ ...state, score: state.score + 1 }) : state;

/** Jeden krok gry jako potok przekształceń; kolizja przerywa go przez Left. */
export const step = (state: GameState): GameState => {
  const start: Either<Collision, GameState> = Right(state);
  return start
    .map(planMove)
    .chain(checkWall)
    .chain(checkSelf)
    .map(moveSnake)
    .map(feed)
    .caseOf({
      Left: (collision): GameState => ({ ...state, status: 'over', collision: Just(collision) }),
      Right: (next) => next,
    });
};
