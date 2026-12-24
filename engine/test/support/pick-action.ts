/** The random player of random-game.ts, which says how it is weighted. */
import { nextInt, type Action } from '../../src/index.ts';

/** `passive` rarely attacks and always ends the turn quickly, so games reach deck-out. */
export type Policy = 'random' | 'passive';

export function pickAction(
  legal: Action[],
  rng: number,
  policy: Policy = 'random',
): [Action, number] {
  const options = legal.filter((a) => a.type !== 'concede');
  const weights = options.map((a): number =>
    policy === 'passive'
      ? a.type === 'endTurn'
        ? 20
        : a.type === 'attack'
          ? 0
          : 4
      : a.type === 'endTurn'
        ? 1
        : a.type === 'giveDon'
          ? 2
          : 4,
  );
  const total = weights.reduce((x, y) => x + y, 0);
  if (total === 0) return [options[0]!, rng];
  let v: number;
  [v, rng] = nextInt(rng, total);
  for (let i = 0; i < options.length; i++) {
    v -= weights[i]!;
    if (v < 0) return [options[i]!, rng];
  }
  return [options.at(-1)!, rng];
}
