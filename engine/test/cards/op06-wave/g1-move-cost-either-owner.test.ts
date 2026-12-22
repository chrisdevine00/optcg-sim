/**
 * OP-06 wave, G1: a move cost that takes either player's Character or Stage to its owner's deck
 * (OP06-043 Aramaki, OP06-102 Kamakiri, OP06-111 Braham, OP06-114 Wyper: "place 1 Stage with a
 * cost of 1 at the bottom of the owner's deck:"). The opponent's card may pay (QA-OP06 Q48, Q52,
 * Q53); with none on either field the ability is not legal (Q19). A cost is not an effect (owner,
 * 2026-12-21; CR 1-3-9-2, 8-3): an opponent's card that "cannot be removed by your opponent's
 * effects" still pays, the owner's "removed by your opponent's effect" watchers and "if this would
 * be removed by your opponent's effect" replacements ignore the move, and an unqualified "leaves
 * the field" watcher still sees it. Planted on vanilla cards.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { BLUE, dec, game, hand, PLAIN_BLUE, PLAIN_PURPLE, pick, V } from '../helpers.ts';
import { errorsOf, expectValid, main, offered, run } from '../m6b-w1/probe.ts';

/** A cost-1 Stage (its text needs a {Dressrosa} Leader, so it is inert here). */
const STAGE1 = 'OP04-096';
/** A cost-2 Stage (only an [Activate: Main] nobody uses). */
const STAGE2 = 'OP09-021';

const COST = [
  {
    move: { from: 'stage', owner: 'any', filter: { cost: { eq: 1 } }, pick: { exactly: 1 } },
    to: { zone: 'deck', position: 'bottom' },
  },
];
const probe = (): Ability => main([{ do: { draw: 1 } }] as never, COST as never);

type Spec = Parameters<typeof game>[0];
const mk = (p1: Partial<Spec> = {}, p2: Partial<Spec> = {}) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [BLUE], ...p1 },
    { leader: PLAIN_BLUE, ...p2 },
  );
  g.state = withAbilities(g.state, BLUE, [probe()]);
  return g;
};
const deckIds = (g: ReturnType<typeof game>, p: 'p1' | 'p2') =>
  g.zone(p, 'deck').map((c) => c.card);

describe('G1 a move cost on either player’s card', () => {
  it('validates owner "any" and "opponent" to a deck; refuses "topOrBottom", several cards, the Life form with "any"', () => {
    expectValid([probe()]);
    const bad = (move: object, to: object = { zone: 'deck', position: 'bottom' }) =>
      errorsOf({
        id: 'a',
        kind: 'activate',
        when: 'activateMain',
        cost: [{ move: { from: 'stage', owner: 'any', pick: { exactly: 1 }, ...move }, to }],
        effect: [{ do: { draw: 1 } }],
      });
    expect(bad({ owner: 'opponent' })).toEqual([]);
    expect(bad({ from: 'characters', filter: { cost: { lte: 2 } } })).toEqual([]);
    expect(bad({}, { zone: 'deck', position: 'topOrBottom' })).not.toEqual([]);
    expect(bad({ pick: { exactly: 2 } })).not.toEqual([]);
    expect(bad({ from: 'characters' }, { zone: 'life', position: 'top' })).not.toEqual([]);
  });

  it('the opponent’s Stage pays: it goes to the bottom of the opponent’s deck (Q48, Q52, Q53)', () => {
    const g = mk({}, { stage: STAGE1 });
    expect(offered(g)).toBe(true);
    const before = hand(g, 'p1').length;
    run(g);
    expect(g.zone('p2', 'stage')).toEqual([]);
    expect(deckIds(g, 'p2').at(-1)).toBe(STAGE1);
    expect(hand(g, 'p1')).toHaveLength(before + 1);
  });

  it('with a Stage on each side the controller chooses; their own goes to their own deck', () => {
    const g = mk({ stage: STAGE1 }, { stage: STAGE1 });
    run(g);
    expect(dec(g)?.kind).toBe('choose');
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(2);
    pick(g, [g.find('p1', 'stage', STAGE1)]);
    expect(g.zone('p1', 'stage')).toEqual([]);
    expect(deckIds(g, 'p1').at(-1)).toBe(STAGE1);
    expect(g.zone('p2', 'stage')).toHaveLength(1);
  });

  it('with no matching card on either field it is not legal (Q19); a cost-2 Stage does not match (control)', () => {
    expect(offered(mk())).toBe(false);
    expect(offered(mk({ stage: STAGE2 }, { stage: STAGE2 }))).toBe(false);
  });

  it('owner (2026-12-21): an opponent’s Stage that cannot be removed by your opponent’s effects still pays (a cost is not an effect)', () => {
    const guard = {
      id: 'g',
      kind: 'permanent',
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: 'cannotBeRemovedByOpponentEffects',
          },
        },
      ],
    } as unknown as Ability;
    const g = mk({}, { stage: STAGE1 });
    g.state = withAbilities(g.state, STAGE1, [guard]);
    expect(offered(g)).toBe(true);
    run(g);
    expect(g.zone('p2', 'stage')).toEqual([]);
    expect(deckIds(g, 'p2').at(-1)).toBe(STAGE1);
    // Its owner pays with it too (control).
    const own = mk({ stage: STAGE1 });
    own.state = withAbilities(own.state, STAGE1, [guard]);
    expect(offered(own)).toBe(true);
  });

  it('owner (2026-12-21): the owner’s "removed from the field by your opponent’s effect" watcher ignores the cost; "leaves the field" sees it', () => {
    const watcher = (event: string, cause?: string) =>
      ({
        id: 'w',
        kind: 'auto',
        when: [{ event, owner: 'you', ...(cause ? { cause } : {}) }],
        effect: [{ do: { draw: 1 } }],
      }) as unknown as Ability;
    expectValid([watcher('removed', 'opponentEffect')]);
    expectValid([watcher('leftField')]);
    const g = mk({}, { stage: STAGE1, hand: [V.c1] });
    g.state = withAbilities(g.state, PLAIN_BLUE, [watcher('removed', 'opponentEffect')]);
    run(g);
    expect(g.zone('p2', 'stage')).toEqual([]);
    expect(hand(g, 'p2')).toHaveLength(1);
    const h = mk({}, { stage: STAGE1, hand: [V.c1] });
    h.state = withAbilities(h.state, PLAIN_BLUE, [watcher('leftField')]);
    run(h);
    expect(hand(h, 'p2')).toHaveLength(2);
  });

  it('owner (2026-12-21): an "if this would be removed by your opponent’s effect" replacement is not offered against the cost', () => {
    const repl = {
      id: 'r',
      kind: 'replacement',
      replaces: { leaveField: { from: 'self', owner: 'you' }, cause: 'opponentEffect' },
      optional: true,
      instead: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
    } as unknown as Ability;
    expectValid([repl]);
    const g = mk({}, { stage: STAGE1, hand: [V.c1] });
    g.state = withAbilities(g.state, STAGE1, [repl]);
    run(g);
    expect(g.zone('p2', 'stage')).toEqual([]);
    expect(deckIds(g, 'p2').at(-1)).toBe(STAGE1);
    expect(hand(g, 'p2')).toEqual([V.c1]);
    expect(dec(g)?.kind).toBe('main');
  });
});
