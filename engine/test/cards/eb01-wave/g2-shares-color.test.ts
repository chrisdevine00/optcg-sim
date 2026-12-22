/**
 * EB-01 wave, G2: a filter "a different color than the returned Character" (EB01-020 Chambres):
 * `{ not: { sameColorsAs: 'R' } }`, R bound to the Character returned to hand by the step before.
 * The bound card is followed to the hand it moved to, and its printed colors are read there; only
 * a card with exactly the same color set is barred (owner, OP-01.3 / EB-01.11, 2026-12-21; it
 * replaced audit reading R5, under which a multicolor card barred each of its colors). Planted on vanilla cards; each test
 * but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import type { GameState } from '@optcg/engine';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { dec, game, pick, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf } from '../m6b-w1/probe.ts';

const RED_FIELD = 'OP04-007'; // Sanji, Red, cost 1, vanilla
const RED_HAND = 'ST01-003'; // Karoo, Red, cost 1, vanilla
const GREEN_HAND = 'OP03-023'; // Alvida, Green, cost 1, vanilla
const GREEN_3 = 'OP02-033'; // Jinbe, Green, cost 2, vanilla
const PURPLE_HAND = V.c1; // Purple, cost 1

const probe = {
  id: 'a',
  kind: 'activate',
  when: 'activateMain',
  effect: [
    {
      do: {
        move: {
          what: { from: 'characters', owner: 'you', pick: { exactly: 1 }, bind: 'R' },
          to: { zone: 'hand' },
        },
      },
      label: 'r',
    },
    {
      ifDid: 'r',
      then: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { cost: { lte: 2 } },
                    { not: { sameColorsAs: 'R' } },
                  ],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
} as unknown as Ability;

/** The probe sits on p1's Leader; p1's field and hand as given. */
const mk = (
  characters: string[],
  hand: string[] = [RED_HAND, GREEN_HAND, GREEN_3, PURPLE_HAND],
) => {
  const g = game({ leader: PLAIN_PURPLE, characters, hand }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, PLAIN_PURPLE, [probe]);
  return g;
};
type G = ReturnType<typeof mk>;
const run = (g: G) => g.act({ type: 'activate', card: g.leader('p1'), ability: 'a' });
const cands = (g: G): string[] =>
  g
    .legal()
    .flatMap((a) =>
      a.type === 'pick' && typeof a.choice === 'string' ? [g.card(a.choice).card] : [],
    )
    .sort();
/** A copy of the state in which `card` is printed in these colors. */
const recolor = (s: GameState, card: string, colors: string[]): GameState => {
  const x = s as unknown as { defs: Record<string, { colors: string[] }> };
  return {
    ...x,
    defs: { ...x.defs, [card]: { ...x.defs[card]!, colors } },
  } as unknown as GameState;
};

describe('G2 "a different color than the returned Character" (sameColorsAs)', () => {
  it('validates with a bound name, and refuses an unbound one', () => {
    expect(errorsOf(probe)).toEqual([]);
    expect(
      errorsOf({
        ...probe,
        effect: [
          {
            do: {
              play: {
                what: { from: 'hand', owner: 'you', filter: { sameColorsAs: 'R' } },
              },
            },
          },
        ],
      }),
    ).not.toEqual([]);
  });

  it('a red Character returned: the green and purple ones may be played, not a red one', () => {
    const g = mk([RED_FIELD]);
    run(g);
    // One Character: nothing to choose, it returns at once (exactly 1).
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    expect(cands(g)).toEqual([GREEN_3, GREEN_HAND, PURPLE_HAND].sort());
    pick(g, [g.find('p1', 'hand', GREEN_HAND)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([GREEN_HAND]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(RED_FIELD);
  });

  it('owner (2026-12-21): a red and green Character returned bars only a red and green one; red and green alone may be played', () => {
    const g = mk([RED_FIELD]);
    g.state = recolor(g.state, RED_FIELD, ['Red', 'Green']);
    run(g);
    expect(cands(g)).toEqual([GREEN_3, GREEN_HAND, PURPLE_HAND, RED_HAND].sort());
  });

  it('with two Characters the chosen one sets the color', () => {
    const g = mk([RED_FIELD, GREEN_3], [RED_HAND, GREEN_HAND]);
    run(g);
    pick(g, [g.find('p1', 'characters', GREEN_3)]);
    expect(cands(g)).toEqual([RED_HAND]);
  });

  it('control: with no Character to return nothing is played (QA-EB01 Q6)', () => {
    const g = mk([]);
    run(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p1', 'characters')).toEqual([]);
  });
});
