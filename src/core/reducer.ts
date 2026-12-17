import { Nothing } from 'purify-ts';
import { placeFood } from './board';
import type { Seed } from './random';
import { step } from './step';
import { validateTurn } from './turn';
import type { Action, Direction, GameState } from './types';

export const createGame = (seed: Seed, size = 20): GameState => {
  const mid = Math.floor(size / 2);
  return placeFood({
    size,
    snake: [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid },
    ],
    direction: 'right',
    nextDirection: 'right',
    food: Nothing,
    score: 0,
    seed,
    status: 'ready',
    collision: Nothing,
  });
};

/** Niedozwolony skręt (Left) zostawia stan bez zmian. */
const turn = (state: GameState, requested: Direction): GameState =>
  state.status === 'ready' || state.status === 'running'
    ? validateTurn(state.direction, requested)
        .map((nextDirection): GameState => ({ ...state, nextDirection, status: 'running' }))
        .orDefault(state)
    : state;

const togglePause = (state: GameState): GameState => {
  switch (state.status) {
    case 'running':
      return { ...state, status: 'paused' };
    case 'paused':
      return { ...state, status: 'running' };
    default:
      return state;
  }
};

export const reducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'turn':
      return turn(state, action.direction);
    case 'tick':
      return state.status === 'running' ? step(state) : state;
    case 'togglePause':
      return togglePause(state);
    case 'restart':
      return createGame(state.seed, state.size);
  }
};
