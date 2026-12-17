export type Seed = number;

/** Generator liniowy (LCG): to samo ziarno daje zawsze tę samą parę [liczba z [0,1), nowe ziarno]. */
export const nextRandom = (seed: Seed): readonly [value: number, seed: Seed] => {
  const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return [next / 2 ** 32, next];
};
