/**
 * `reduce` leaves the state it is given as it was (ARCHITECTURE §2.1). A session keeps earlier states
 * as checkpoints and goes back to them, and a friend game is rebuilt from its record after every
 * sleep: a mark written into an earlier state would be in the one and not in the other.
 *
 * Every state is frozen all the way down before the next action, so a write into it throws where it
 * is made. States share what did not change, so only the new parts are frozen each time.
 */
import { describe, expect, it } from 'vitest';
import {
  createGame,
  legalActions,
  reduce,
  seedRng,
  type Action,
  type GameSetup,
} from '../../src/index.ts';
import { internals } from '../../src/testing.ts';
import { cards } from '../fixtures/index.ts';
import { extraDecksFor, metaDecks, standardDecksFor } from '../support/decks.ts';
import { pickAction } from '../support/pick-action.ts';
import { entropyFor } from '../support/seed.ts';

/** Enough for a K.O. held up by a question (seeds 104, 140, 160, ...): the write this test found. */
const GAMES = Math.max(500, Math.ceil(Number(process.env.ENGINE_GAMES ?? 500) / 4));

function freeze<T>(v: T): T {
  if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) {
    Object.freeze(v);
    Object.values(v).forEach(freeze);
  }
  return v;
}

const decksFor = (seed: number): GameSetup['decks'] => {
  const all = metaDecks();
  const [p1, p2] =
    seed % 3 === 0
      ? [all[seed % all.length]!, all[(7 * seed + 1) % all.length]!]
      : (seed % 3 === 1 ? standardDecksFor : extraDecksFor)(seed);
  return { p1, p2 };
};

describe('reduce', () => {
  it(`never writes into the state it is given, over ${GAMES} seeded games`, () => {
    const problems: string[] = [];
    let actions = 0;
    let koedInBattle = 0;
    for (let seed = 1; seed <= GAMES; seed++) {
      // Half are server games, whose random streams are objects.
      const entropy = seed % 2 ? { entropy: entropyFor(seed) } : {};
      let g = createGame({ seed, ...entropy, decks: decksFor(seed), cards: cards() }).state;
      let rng = seedRng(seed);
      for (let n = 0; ; n++) {
        freeze(g);
        const legal = legalActions(g);
        if (legal.every((a) => a.type === 'concede')) break;
        let action: Action;
        [action, rng] = pickAction(legal, rng);
        try {
          g = reduce(g, action).state;
        } catch (e) {
          const where = (e as Error).stack?.split('\n')[1]?.trim();
          problems.push(
            `seed ${seed}, action ${n} ${JSON.stringify(action)}: ${String(e)} ${where}`,
          );
          break;
        }
        actions++;
        if (internals(g).battle?.targetKOd) koedInBattle++;
      }
    }
    expect(problems.slice(0, 6).join('\n')).toBe('');
    expect(actions).toBeGreaterThan(GAMES * 60);
    // The mark this test was written for was made, by a battle that K.O.'d its target.
    expect(koedInBattle).toBeGreaterThan(10);
  }, 600_000);
});
