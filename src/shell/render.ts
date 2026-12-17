import type { GameState, Point, Status } from "../core/types";

const CELL = 20;
const INK = "#232a16";

const MESSAGES: Readonly<Record<Status, string>> = {
  ready: "Press arrows or WSAD to move",
  running: "Press SPACE to pause",
  paused: "[PAUSED] Press SPACE to resume",
  over: "Game over. Press R to restart",
  won: "You won! Press R to restart",
};

const message = (state: GameState): string =>
  state.collision
    .map((c) => (c === "wall" ? "Wall collision" : "Self collision"))
    .map((text) => `${text}. Press R to restart`)
    .orDefault(MESSAGES[state.status]);

export type View = Readonly<{
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  score: HTMLElement;
  status: HTMLElement;
}>;

export const render =
  (view: View) =>
  (state: GameState): void => {
    const { canvas, context } = view;
    const side = state.size * CELL;
    if (canvas.width !== side) {
      canvas.width = side;
      canvas.height = side;
    }
    context.clearRect(0, 0, side, side);
    context.fillStyle = INK;

    const square = (margin: number) => (p: Point) =>
      context.fillRect(
        p.x * CELL + margin,
        p.y * CELL + margin,
        CELL - 2 * margin,
        CELL - 2 * margin,
      );

    state.snake.forEach(square(1));
    state.food.ifJust(square(5));

    view.score.textContent = String(state.score);
    view.status.textContent = message(state);
  };
