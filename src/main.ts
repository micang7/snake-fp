import { Maybe } from "purify-ts";
import { createGame, reducer } from "./core/reducer";
import { bindKeyboard } from "./shell/input";
import { render, type View } from "./shell/render";
import { createStore } from "./shell/store";

const TICK_MS = 150;

const element = <E extends Element>(selector: string): Maybe<E> =>
  Maybe.fromNullable(document.querySelector<E>(selector));

const findView = (): Maybe<View> =>
  element<HTMLCanvasElement>("#board").chain((canvas) =>
    Maybe.fromNullable(canvas.getContext("2d")).chain((context) =>
      element<HTMLElement>("#score").chain((score) =>
        element<HTMLElement>("#status").map((status) => ({
          canvas,
          context,
          score,
          status,
        })),
      ),
    ),
  );

findView().caseOf({
  Just: (view) => {
    // Date.now() to efekt uboczny, dlatego ziarno powstaje na brzegu aplikacji
    const dispatch = createStore(
      reducer,
      createGame(Date.now() >>> 0),
      render(view),
    );
    bindKeyboard(dispatch);
    window.setInterval(() => dispatch({ type: "tick" }), TICK_MS);
  },
  Nothing: () => {
    console.error("Required HTML elements not available.");
  },
});
