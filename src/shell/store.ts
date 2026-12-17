/** Jedyne mutowalne miejsce w aplikacji: bieżący stan zamknięty w domknięciu. */
export const createStore = <S, A>(
  reducer: (state: S, action: A) => S,
  initial: S,
  listener: (state: S) => void,
): ((action: A) => void) => {
  let state = initial;
  listener(state);
  return (action) => {
    state = reducer(state, action);
    listener(state);
  };
};
