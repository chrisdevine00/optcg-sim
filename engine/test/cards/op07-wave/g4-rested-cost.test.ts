/**
 * OP-07 wave, G4: a `rested` watcher that counts a rest paid as a cost (OP07-031 Bartolomeo: "If a
 * Character is rested by your effect"; QA-OP07 Q13: resting your Character to pay "[Activate: Main]
 * Rest this Character:" counts). Opt-in (`includeCosts`): a cost rest is a rest by the payer's
 * effect; an attack's rest is not an effect, and the other player's watcher does not see it as theirs.
 * Planted on vanilla cards; each test fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { BLUE, dec, game, hand, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

/** "When a Character is rested by your effect, draw 1 card." */
const watch = (extra: Record<string, unknown> = { includeCosts: true }) =>
  ({
    id: 'w',
    kind: 'auto',
    when: [
      {
        event: 'rested',
        owner: 'any',
        filter: { category: ['Character'] },
        by: 'yourEffect',
        ...extra,
      },
    ],
    effect: [{ do: { draw: 1 } }],
  }) as unknown as Ability;
const boost = {
  do: { power: { target: { from: 'self', owner: 'you' }, amount: 1000, duration: 'thisTurn' } },
};
/** "[Activate: Main] Rest this Character: +1000 power during this turn." */
const restSelf = {
  id: 'a',
  kind: 'activate',
  when: 'activateMain',
  cost: [{ restSelf: true }],
  effect: [boost],
} as unknown as Ability;
/** "[Activate: Main] You may rest 1 of your Characters: +1000 power during this turn." */
const restOne = {
  id: 'b',
  kind: 'activate',
  when: 'activateMain',
  cost: [{ rest: { from: 'characters', owner: 'you', pick: { exactly: 1 } } }],
  effect: [boost],
} as unknown as Ability;

/** p1: BLUE watches, V.c1 pays. p2: V.c2, optionally with a watcher of its own. */
const mk = (w: Ability = watch(), payer: Ability = restSelf) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE, V.c1], costArea: { active: 2, rested: 0 } },
    { leader: PLAIN_PURPLE, characters: [V.c2], costArea: { active: 2, rested: 0 } },
  );
  g.state = withAbilities(g.state, BLUE, [w]);
  g.state = withAbilities(g.state, V.c1, [payer]);
  return g;
};
type G = ReturnType<typeof mk>;
const pay = (g: G, ability = 'a') =>
  g.act({ type: 'activate', card: g.find('p1', 'characters', V.c1), ability });

describe('G4 a rested watcher that counts a rest paid as a cost', () => {
  it('validates; includeCosts needs a "by"', () => {
    expectValid([watch(), restSelf, restOne]);
    expect(errorsOf(watch({ includeCosts: true, by: undefined }))).not.toEqual([]);
    expect(errorsOf(watch({ includeCosts: false }))).not.toEqual([]);
  });

  it('"Rest this Character:" as a cost fires the watcher (QA-OP07 Q13)', () => {
    const g = mk();
    const n = hand(g, 'p1').length;
    pay(g);
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(true);
    expect(hand(g, 'p1')).toHaveLength(n + 1);
  });

  it('a "rest 1 of your Characters" cost fires it too', () => {
    const g = mk(watch(), restOne);
    const n = hand(g, 'p1').length;
    pay(g, 'b');
    if (dec(g)?.kind === 'choose')
      g.act({ type: 'pick', choice: g.find('p1', 'characters', V.c1) });
    expect(hand(g, 'p1')).toHaveLength(n + 1);
  });

  it('control: without includeCosts a cost rest does not count', () => {
    const g = mk(watch({}));
    const n = hand(g, 'p1').length;
    pay(g);
    expect(hand(g, 'p1')).toHaveLength(n);
  });

  it('an attack’s rest is not an effect', () => {
    const g = mk();
    const n = hand(g, 'p1').length;
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', BLUE), target: g.leader('p2') });
    expect(g.card(g.find('p1', 'characters', BLUE)).rested).toBe(true);
    expect(hand(g, 'p1')).toHaveLength(n);
  });

  it('the other player’s "your effect" watcher does not count your cost; their "opponent’s effect" one does', () => {
    const g = mk(watch({}));
    g.state = withAbilities(g.state, V.c2, [watch()]);
    const n = hand(g, 'p2').length;
    pay(g);
    expect(hand(g, 'p2')).toHaveLength(n);

    const h = mk(watch({}));
    h.state = withAbilities(h.state, V.c2, [watch({ includeCosts: true, by: 'opponentEffect' })]);
    const m = hand(h, 'p2').length;
    pay(h);
    expect(hand(h, 'p2')).toHaveLength(m + 1);
  });
});
