/**
 * ST-10-14 wave, G1: a permanent "your face-up Life cards are placed at the bottom of your deck
 * instead of being added to your hand" (ST13-003 Monkey.D.Luffy). Planted on a plain Leader; the
 * Q4 case uses the real ST13-012 Makino. Each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../../src/testing.ts';
import {
  accept,
  dec,
  endCounter,
  expectDecision,
  game,
  hand,
  option,
  passBlock,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  V,
} from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';
import type { TestGame } from '../../fixtures/index.ts';

const perm = {
  id: 'rule',
  kind: 'permanent',
  apply: [{ faceUpLifeToDeckBottom: true }],
} as unknown as Ability;
const trig = { id: 't', kind: 'trigger', effect: [{ do: { draw: 1 } }] } as unknown as Ability;

type LifeSpec = (string | { card: string; faceUp: boolean })[];
const up = (card: string) => ({ card, faceUp: true });

/** p2 attacks p1's Leader (planted) with a 9000 vanilla; p1's Life is `life`. */
function damaged(life: LifeSpec, planted = true): TestGame {
  const g = game(
    { leader: PLAIN_PURPLE, life },
    { leader: PLAIN_BLUE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  if (planted) g.state = withAbilities(g.state, PLAIN_PURPLE, [perm]);
  g.state = withAbilities(g.state, V.c1, [trig]);
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  if (dec(g)?.kind === 'block') passBlock(g);
  if (dec(g)?.kind === 'counter') endCounter(g);
  return g;
}

const deckBottom = (g: TestGame) => {
  const deck = g.zone('p1', 'deck');
  return deck[deck.length - 1]!;
};

const negateLeader = (g: TestGame, turn: number) => {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'negate',
      target: g.leader('p1'),
      duration: { kind: 'thisTurn', turn },
      controller: 'p2',
    },
  }).state;
};

describe('G1 face-up Life cards to the deck bottom instead of the hand', () => {
  it('validates; refuses a non-true value', () => {
    expectValid([perm]);
    expect(errorsOf({ ...perm, apply: [{ faceUpLifeToDeckBottom: false }] })).not.toEqual([]);
  });

  it('QA-ST13 Q3: a face-up card taken by damage goes to the deck bottom face-down, no [Trigger] is offered', () => {
    const g = damaged([up(V.c1), V.c2]);
    expect(dec(g)?.kind).not.toBe('trigger');
    expect(hand(g, 'p1')).not.toContain(V.c1);
    expect(deckBottom(g).card).toBe(V.c1);
    expect(deckBottom(g).faceUp).toBe(false);
    expect(g.life('p1')).toBe(1);
    // Still damage: the Life card left and the damage counted.
    expect(g.eventsOfType('CardMoved').some((e) => e.from === 'life' && e.to === 'deck')).toBe(
      true,
    );
  });

  it('a face-down card taken by damage goes to the hand as usual (control)', () => {
    const g = damaged([V.c1, up(V.c2)]);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toContain(V.c1);
  });

  it('with the Leader negated a face-up card goes to the hand, its [Trigger] offered', () => {
    const g = game(
      { leader: PLAIN_PURPLE, life: [up(V.c1), V.c2] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, PLAIN_PURPLE, [perm]);
    g.state = withAbilities(g.state, V.c1, [trig]);
    negateLeader(g, 4);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    if (dec(g)?.kind === 'block') passBlock(g);
    if (dec(g)?.kind === 'counter') endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toContain(V.c1);
  });

  it("QA-ST13 Q4: Makino's cost paid with a face-up card puts it at the deck bottom; the cost is not paid and the look does not happen", () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['ST13-012'],
        life: [V.c1, V.c2, up(V.c3)],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    g.state = withAbilities(g.state, PLAIN_PURPLE, [perm]);
    play(g, 'ST13-012');
    accept(g);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckBottom(g).card).toBe(V.c3);
    expect(dec(g)?.kind).toBe('main');
    expect(g.eventsOfType('CardsLooked')).toHaveLength(0);
    expect(
      g
        .eventsOfType('EffectDeclined')
        .some((e) => (e as { reason?: string }).reason === 'costNotPaid'),
    ).toBe(true);
  });

  it("Makino's cost paid with a face-down card is paid as usual (control)", () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['ST13-012'],
        life: [V.c1, V.c2, up(V.c3)],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    g.state = withAbilities(g.state, PLAIN_PURPLE, [perm]);
    play(g, 'ST13-012');
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(dec(g)?.kind).toBe('order');
  });

  it("QA-ST13 Q5: the opponent's effect adding your face-up top Life card to your hand puts it at your deck bottom", () => {
    const g = game(
      { leader: PLAIN_PURPLE, life: [up(V.c1), V.c2] },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, PLAIN_PURPLE, [perm]);
    g.state = withAbilities(g.state, PLAIN_BLUE, [
      {
        id: 'planted',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: {
              move: {
                what: { from: 'lifeTop', owner: 'opponent', pick: { upTo: 1 } },
                to: { zone: 'hand' },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    g.act({ type: 'activate', card: g.leader('p2'), ability: 'planted' });
    if (dec(g)?.kind === 'optional') accept(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckBottom(g).card).toBe(V.c1);
    expect(g.life('p1')).toBe(1);
  });

  it('your own effect adding a face-up Life card to your hand puts it at the deck bottom', () => {
    const g = game({ leader: PLAIN_PURPLE, life: [up(V.c1), V.c2] }, { leader: PLAIN_BLUE });
    g.state = withAbilities(g.state, PLAIN_PURPLE, [
      perm,
      {
        id: 'planted',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: { move: { what: { from: 'lifeTopOrBottom', owner: 'you' }, to: { zone: 'hand' } } },
          },
        ],
      } as unknown as Ability,
    ]);
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckBottom(g).card).toBe(V.c1);
  });

  // Review m6b-ST-10-14 R2: a replaced Life-to-hand move did not happen, so "If you do" fails.
  const planted = (effect: unknown[], extra: Record<string, unknown> = {}) =>
    ({
      id: 'planted',
      kind: 'activate',
      when: 'activateMain',
      effect,
      ...extra,
    }) as unknown as Ability;
  const drawIfDid = { ifDid: 'took', then: [{ do: { draw: 1 } }] };
  const handAfter = (life: LifeSpec, ab: Ability, end?: 'top' | 'bottom') => {
    const g = game({ leader: PLAIN_PURPLE, life, deck: [V.c4, V.c4] }, { leader: PLAIN_BLUE });
    g.state = withAbilities(g.state, PLAIN_PURPLE, [perm, ab]);
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
    if (dec(g)?.kind === 'optional') accept(g);
    if (end) option(g, end);
    return g;
  };

  it('R2: a labelled top-or-bottom move whose face-up card is redirected does not count as done', () => {
    const ab = planted([
      {
        do: { move: { what: { from: 'lifeTopOrBottom', owner: 'you' }, to: { zone: 'hand' } } },
        label: 'took',
      },
      drawIfDid,
    ]);
    expect(hand(handAfter([up(V.c1), V.c2], ab, 'top'), 'p1')).toEqual([]);
    expect(hand(handAfter([up(V.c1), V.c2], ab, 'bottom'), 'p1')).toEqual([V.c2, V.c4]);
  });

  it('R2: an accepted "you may" add from the Life top, redirected, does not count as done', () => {
    const ab = planted([
      {
        may: [
          {
            do: {
              move: {
                what: { from: 'lifeTop', owner: 'you', pick: { exactly: 1 } },
                to: { zone: 'hand' },
              },
            },
          },
        ],
        label: 'took',
      },
      drawIfDid,
    ]);
    expect(hand(handAfter([up(V.c1), V.c2], ab), 'p1')).toEqual([]);
    expect(hand(handAfter([V.c1, up(V.c2)], ab), 'p1')).toEqual([V.c1, V.c4]);
  });

  it('R2: "add all your Life cards to your hand" as a cost with a face-up card among them is not paid', () => {
    const ab = planted([{ do: { draw: 1 } }], {
      cost: [{ lifeToHand: { from: 'top', n: 'all' } }],
    });
    const g = handAfter([V.c1, up(V.c2)], ab);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(deckBottom(g).card).toBe(V.c2);
    expect(
      g
        .eventsOfType('EffectDeclined')
        .some((e) => (e as { reason?: string }).reason === 'costNotPaid'),
    ).toBe(true);
    // Control: all face-down, the cost is paid and the effect draws.
    expect(hand(handAfter([V.c1, V.c2], ab), 'p1').sort()).toEqual([V.c1, V.c2, V.c4].sort());
  });
});
