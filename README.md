# Snake w stylu funkcyjnym (TypeScript + Vite)

## Uruchomienie

    docker build -t snake .
    docker run --rm -p 8080:80 snake     # http://localhost:8080

Bez Dockera: `npm ci`, potem `npm run dev` lub `npm test`.

## Architektura

- monady Maybe i Either pochodzą z biblioteki `purify-ts`
- `src/core` - czysta logika (bez DOM, czasu i `Math.random`)
- `src/shell` - efekty (klawiatura, canvas, przechowywanie stanu)
- `src/main.ts` - złożenie całości, zegar gry

Zależności idą w jedną stronę: `shell` zna `core`, `core` nie zna `shell`.

## Wykorzystane elementy programowania funkcyjnego

| Element                                   | Miejsce                                   |
| ----------------------------------------- | ----------------------------------------- |
| Funkcje czyste, typy readonly             | `src/core`                                |
| Niemutowalne aktualizacje (spread, slice) | `step.ts`, `reducer.ts`                   |
| map / filter / reduce                     | `board.ts`                                |
| Maybe                                     | jedzenie, kolizja, klawisze, elementy DOM |
| Either                                    | kolizje (`step.ts`), skręt (`turn.ts`)    |
| Reducer                                   | `reducer.ts`                              |
| Potok przekształceń                       | `step` w `step.ts`                        |
| Losowość z ziarnem w stanie               | `random.ts`, `placeFood`                  |
| Domknięcia, funkcje wyższego rzędu        | `store.ts`, `render.ts`                   |
| Testy na zamrożonym stanie                | `tests/core.test.ts`                      |
