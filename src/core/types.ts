import type { Maybe } from 'purify-ts';
import type { Seed } from './random';

export type Point = Readonly<{ x: number; y: number }>;
export type Direction = 'up' | 'down' | 'left' | 'right';
export type Status = 'ready' | 'running' | 'paused' | 'over' | 'won';
export type Collision = 'wall' | 'self';
export type TurnError = 'reverse';

/** Niepusta lista - wąż zawsze ma głowę. */
export type Snake = readonly [Point, ...Point[]];

export type GameState = Readonly<{
  size: number;
  snake: Snake;
  direction: Direction; // kierunek ostatniego ruchu
  nextDirection: Direction; // kierunek na najbliższy krok
  food: Maybe<Point>;
  score: number;
  seed: Seed;
  status: Status;
  collision: Maybe<Collision>;
}>;

export type Action =
  | Readonly<{ type: 'turn'; direction: Direction }>
  | Readonly<{ type: 'tick' }>
  | Readonly<{ type: 'togglePause' }>
  | Readonly<{ type: 'restart' }>;
