import { Left, Right, type Either } from 'purify-ts';
import type { Direction, TurnError } from './types';

const OPPOSITE: Readonly<Record<Direction, Direction>> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export const validateTurn = (
  current: Direction,
  requested: Direction,
): Either<TurnError, Direction> =>
  OPPOSITE[current] === requested ? Left('reverse') : Right(requested);
