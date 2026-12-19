/**
 * EB-01 wave, G1: "[Once Per Turn] When a Character is K.O.'d, draw 1 card and trash 1 card from
 * your hand" (EB01-047 Laboon). `koed` with `owner: 'any'` watches either player's Characters, and
 * the watcher's own K.O. fires it too (QA-EB01 Q18), from the trash as an [On K.O.] resolves.
 * Planted on vanilla cards; each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../../src/testing.ts';
import {
  BLUE,
  dec,
  game,
  hand,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  trash,
  V,
} from '../helpers.ts';
import { negate } from '../helpers-sabo.ts';
import { errorsOf, expectValid, main, run } from '../m6b-w1/probe.ts';

const watcher = (owner: 'any' | 'you' = 'any') =>
  ({
    id: 'w',
    kind: 'auto',
    oncePerTurn: true,
    when: [{ event: 'koed', filter: { category: ['Character'] }, owner }],
    effect: [
      { do: { draw: 1 } },
      { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
    ],
  }) as unknown as Ability;

/** p1 has the watcher on `V.c1` and the probe card `BLUE`; p2 has two vanillas. */
const mk = (owner: 'any' | 'you' = 'any') => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [V.c1, BLUE] },
    { leader: PLAIN_BLUE, characters: [PURPLE, V.c2] },
  );
  g.state = withAbilities(g.state, V.c1, [watcher(owner)]);
  return g;
};
type G = ReturnType<typeof mk>;
const ko = (g: G, p: 'p1' | 'p2', card: string, by: 'p1' | 'p2' = 'p2') =>
  (g.state = applyOp(g.state, { op: 'ko', card: g.find(p, 'characters', card), by }).state);
const deck = (g: G) => g.zone('p1', 'deck').length;
/** Answer the watcher's hand trash with the first card in hand. */
const trashOne = (g: G) => pick(g, [g.zone('p1', 'hand')[0]!.instance]);

describe('G1 "when a Character is K.O.\'d" (koed, owner any)', () => {
  it('validates owner any', () => {
    expectValid([watcher('any')]);
    expect(
      errorsOf({ ...watcher(), when: [{ event: 'koed', filter: {}, owner: 'all' }] }),
    ).not.toEqual([]);
  });

  it('its own K.O. by an effect fires it, from the trash (QA-EB01 Q18)', () => {
    const g = mk();
    const before = deck(g);
    ko(g, 'p1', V.c1);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    trashOne(g);
    expect(deck(g)).toBe(before - 1);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1').sort()).toEqual([BLUE, V.c1].sort());
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it("an opponent's Character K.O.'d in battle fires it", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [V.c1, V.c7] },
      { leader: PLAIN_BLUE, characters: [{ card: PURPLE, rested: true }] },
    );
    g.state = withAbilities(g.state, V.c1, [watcher()]);
    const before = deck(g);
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', V.c7),
      target: g.find('p2', 'characters', PURPLE),
    });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    trashOne(g);
    expect(deck(g)).toBe(before - 1);
  });

  it("two Characters K.O.'d by one effect fire it once ([Once Per Turn])", () => {
    const g = mk();
    g.state = withAbilities(g.state, BLUE, [
      main([{ do: { ko: { from: 'characters', owner: 'opponent' } } }] as never),
    ]);
    const before = deck(g);
    run(g);
    trashOne(g);
    expect(g.zone('p2', 'characters')).toEqual([]);
    expect(deck(g)).toBe(before - 1);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it("K.O.'d together with another Character, it resolves once, from the trash", () => {
    const g = mk();
    g.state = withAbilities(g.state, BLUE, [
      main([
        { do: { ko: { from: 'characters', owner: 'you', filter: { cost: { eq: 1 } } } } },
      ] as never),
    ]);
    const before = deck(g);
    run(g);
    // The activation it had on the field when its mate left first cannot resolve once it is gone
    // (G29); only the one from the trash draws.
    expect(dec(g)).toMatchObject({ kind: 'order', player: 'p1' });
    while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    trashOne(g);
    expect(deck(g)).toBe(before - 1);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it("a negated watcher K.O.'d does not fire", () => {
    const g = mk();
    negate(g, g.find('p1', 'characters', V.c1), 'p2');
    const before = deck(g);
    ko(g, 'p1', V.c1);
    expect(deck(g)).toBe(before);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('control: a watcher of your own Characters does not see its own K.O. (unchanged)', () => {
    const g = mk('you');
    const before = deck(g);
    ko(g, 'p1', V.c1);
    expect(deck(g)).toBe(before);
    ko(g, 'p1', BLUE);
    expect(deck(g)).toBe(before);
  });
});
