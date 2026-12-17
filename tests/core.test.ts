import { describe, expect, it } from "vitest";
import { Just, Nothing } from "purify-ts";
import { freeCells, occupies } from "../src/core/board";
import { nextRandom } from "../src/core/random";
import { createGame, reducer } from "../src/core/reducer";
import type { GameState } from "../src/core/types";

const deepFreeze = <T>(value: T): T => {
  if (typeof value === "object" && value !== null) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
};

const running = (changes: Partial<GameState> = {}): GameState =>
  deepFreeze({
    ...createGame(1, 10),
    status: "running",
    food: Nothing,
    ...changes,
  });

const tick = (state: GameState) => reducer(state, { type: "tick" });

describe("czystość i niemutowalność", () => {
  it("to samo ziarno daje ten sam wynik", () => {
    expect(nextRandom(42)).toEqual(nextRandom(42));
    expect(createGame(42)).toEqual(createGame(42));
  });

  it("krok jest deterministyczny i nie zmienia zamrożonego stanu", () => {
    const state = running();
    const before = [...state.snake];
    expect(tick(state)).toEqual(tick(state));
    expect(state.snake).toEqual(before);
    expect(tick(state).snake[0]).toEqual({ x: 6, y: 5 });
  });
});

describe("reguły gry", () => {
  it("zjedzenie wydłuża węża i losuje jedzenie na wolnym polu", () => {
    const state = running({ food: Just({ x: 6, y: 5 }) });
    const next = tick(state);
    expect(next.snake).toHaveLength(4);
    expect(next.score).toBe(1);
    expect(next.seed).not.toBe(state.seed);
    expect(
      next.food.map((food) => occupies(next.snake, food)).orDefault(true),
    ).toBe(false);
  });

  it("odrzuca zawracanie", () => {
    const state = running();
    expect(reducer(state, { type: "turn", direction: "left" })).toBe(state);
  });

  it("wykrywa uderzenie w ścianę", () => {
    const next = tick(
      running({
        snake: [
          { x: 9, y: 0 },
          { x: 8, y: 0 },
        ],
      }),
    );
    expect(next.status).toBe("over");
    expect(next.collision).toEqual(Just("wall"));
  });

  const loop: GameState["snake"] = [
    { x: 2, y: 2 },
    { x: 3, y: 2 },
    { x: 3, y: 3 },
    { x: 2, y: 3 },
  ];
  const goingDown = { direction: "left", nextDirection: "down" } as const;

  it("wykrywa ugryzienie własnego ciała", () => {
    const next = tick(
      running({ ...goingDown, snake: [...loop, { x: 1, y: 3 }] }),
    );
    expect(next.collision).toEqual(Just("self"));
  });

  it("pozwala wejść na pole zwalniane przez ogon", () => {
    expect(tick(running({ ...goingDown, snake: loop })).status).toBe("running");
  });

  it("zapełnienie planszy to wygrana", () => {
    const next = tick(
      running({
        size: 2,
        snake: [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 1, y: 1 },
        ],
        direction: "left",
        nextDirection: "down",
        food: Just({ x: 0, y: 1 }),
      }),
    );
    expect(next.status).toBe("won");
    expect(freeCells(next.size, next.snake)).toEqual([]);
  });

  it("pauza zatrzymuje ruch", () => {
    const paused = reducer(running(), { type: "togglePause" });
    expect(tick(paused)).toBe(paused);
  });
});
