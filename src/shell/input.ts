import { Maybe } from "purify-ts";
import type { Action, Direction } from "../core/types";

const turn = (direction: Direction): Action => ({ type: "turn", direction });

const KEYS: Readonly<Record<string, Action>> = {
  arrowup: turn("up"),
  arrowdown: turn("down"),
  arrowleft: turn("left"),
  arrowright: turn("right"),
  w: turn("up"),
  s: turn("down"),
  a: turn("left"),
  d: turn("right"),
  " ": { type: "togglePause" },
  r: { type: "restart" },
};

export const keyToAction = (key: string): Maybe<Action> =>
  Maybe.fromNullable(KEYS[key.toLowerCase()]);

export const bindKeyboard = (dispatch: (action: Action) => void): void => {
  window.addEventListener("keydown", (event) => {
    keyToAction(event.key).ifJust((action) => {
      event.preventDefault();
      dispatch(action);
    });
  });
};
