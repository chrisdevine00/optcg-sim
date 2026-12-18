/**
 * OP-08 wave, G1: an attack that costs the attacker's controller cards from hand (OP08-043
 * Edward.Newgate: "none of the selected Characters can attack unless your opponent trashes 2 cards
 * from their hand whenever they attack"). Reading R4 of docs/research/m6b-audit/OP-08.md: a cost
 * paid at each attack, as it is declared, before [When Attacking]; with fewer than 2 cards in hand the
 * Character cannot attack (official OP-11 Q&A, OP11-058 Q29). The set is fixed when the effect
 * resolves: a Character played later attacks freely (official OP-08 Q&A, OP08-043 Q9).
 * Planted on vanilla cards; each test fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { queries, whyNot } from '@optcg/engine';
import { withAbilities, withKeywords, type Ability } from '../../../src/testing.ts';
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
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const TAX = [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 2 } } }];
/** "[Activate: Main] None of your opponent's Characters can attack until the end of their next turn unless they trash 2 cards from their hand whenever they attack." */
const tax = (what: unknown = { attackCost: TAX }) =>
  ({
    id: 'a',
    kind: 'activate',
    when: 'activateMain',
    effect: [
      {
        do: {
          restrict: {
            target: { from: 'characters', owner: 'opponent' },
            what,
            duration: 'untilEndOfOpponentsNextTurn',
          },
        },
      },
    ],
  }) as unknown as Ability;

/** p1 has the probe on BLUE; p2 has a cost-2 vanilla Character, and `p2Hand` in hand (+1 at the draw). */
const mk = (p2Hand: string[] = [PURPLE]) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE], costArea: { active: 2, rested: 0 } },
    {
      leader: PLAIN_PURPLE,
      characters: [V.c2],
      hand: p2Hand,
      costArea: { active: 8, rested: 0 },
    },
  );
  g.state = withAbilities(g.state, BLUE, [tax()]);
  return g;
};
const run = (g: ReturnType<typeof mk>) =>
  g.act({ type: 'activate', card: g.find('p1', 'characters', BLUE), ability: 'a' });
const attacksBy = (g: ReturnType<typeof mk>, id: string) =>
  g.legal().filter((a) => a.type === 'attack' && a.attacker === id);
const toP2 = (g: ReturnType<typeof mk>) => {
  run(g);
  g.act({ type: 'endTurn' });
  expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
};

describe('G1 an attack that costs cards from hand', () => {
  it('validates; other costs, a permanent and a player target are refused', () => {
    expectValid([tax()]);
    expect(
      errorsOf(
        tax({ attackCost: [{ trash: { from: 'trash', owner: 'you', pick: { exactly: 2 } } }] }),
      ),
    ).not.toEqual([]);
    expect(errorsOf(tax({ attackCost: [{ donMinus: 1 }] }))).not.toEqual([]);
    expect(errorsOf(tax({ attackCost: [] }))).not.toEqual([]);
    expect(
      errorsOf({
        id: 'p',
        kind: 'permanent',
        apply: [
          {
            restrict: {
              target: { from: 'characters', owner: 'opponent' },
              what: { attackCost: TAX },
            },
          },
        ],
      }),
    ).not.toEqual([]);
  });

  it('with 1 card in hand the restricted Character cannot attack; the Leader still can', () => {
    const g = mk([]);
    toP2(g);
    expect(hand(g, 'p2')).toHaveLength(1); // the drawn card
    const c = g.find('p2', 'characters', V.c2);
    expect(attacksBy(g, c)).toEqual([]);
    expect(attacksBy(g, g.find('p2', 'leader', PLAIN_PURPLE)).length).toBeGreaterThan(0);
    const why = whyNot(g.state, 'p2', { type: 'attack', attacker: c, target: g.leader('p1') });
    expect(why?.text).toMatch(/trash 2 cards from your hand/);
    // The view shows the price.
    expect(queries.card(g.state, c).attackCost).toEqual({
      text: 'trash 2 cards from your hand',
      hand: 2,
    });
  });

  it('with 2 cards it attacks: the controller picks 2, both are trashed before the attack is declared', () => {
    const g = mk();
    toP2(g);
    const c = g.find('p2', 'characters', V.c2);
    expect(attacksBy(g, c).length).toBeGreaterThan(0);
    const before = g.events.length;
    g.act({ type: 'attack', attacker: c, target: g.find('p1', 'leader', PLAIN_BLUE) });
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p2' });
    expect(queries.card(g.state, c).rested).toBe(false); // not declared yet
    pick(
      g,
      g.zone('p2', 'hand').map((x) => x.instance),
    );
    expect(hand(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toHaveLength(2);
    const ev = g.events.slice(before);
    const moved = ev.findIndex((e) => e.type === 'CardMoved' && e.to === 'trash');
    const declared = ev.findIndex((e) => e.type === 'AttackDeclared');
    expect(moved).toBeGreaterThanOrEqual(0);
    expect(declared).toBeGreaterThan(moved);
    expect(queries.card(g.state, c).rested).toBe(true);
    expect(dec(g)?.kind).toBe('block');
  });

  it('pays before [When Attacking]: the attacker’s own draw comes after the trash', () => {
    const g = mk();
    g.state = withAbilities(g.state, V.c2, [
      { id: 'w', kind: 'auto', when: ['whenAttacking'], effect: [{ do: { draw: 1 } }] } as Ability,
    ]);
    toP2(g);
    const c = g.find('p2', 'characters', V.c2);
    g.act({ type: 'attack', attacker: c, target: g.find('p1', 'leader', PLAIN_BLUE) });
    pick(
      g,
      g.zone('p2', 'hand').map((x) => x.instance),
    );
    // Two trashed from a hand of 2, then 1 drawn: the drawn card was not available to pay.
    expect(trash(g, 'p2')).toHaveLength(2);
    expect(hand(g, 'p2')).toHaveLength(1);
  });

  it('a Character played after the effect resolved attacks without paying (OP08-043 Q9)', () => {
    const g = mk([V.c3]);
    g.state = withKeywords(g.state, V.c3, ['Rush']);
    toP2(g);
    g.act({ type: 'playCard', card: g.find('p2', 'hand', V.c3) });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    const late = g.find('p2', 'characters', V.c3);
    expect(queries.card(g.state, late).attackCost).toBeUndefined();
    const handBefore = hand(g, 'p2').length;
    g.act({ type: 'attack', attacker: late, target: g.find('p1', 'leader', PLAIN_BLUE) });
    expect(dec(g)?.kind).toBe('block');
    expect(hand(g, 'p2')).toHaveLength(handBefore);
  });

  it('ends with the opponent’s turn: on their following turn the attack is free', () => {
    const g = mk([]);
    toP2(g);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    const c = g.find('p2', 'characters', V.c2);
    expect(queries.card(g.state, c).attackCost).toBeUndefined();
    expect(attacksBy(g, c).length).toBeGreaterThan(0);
  });
});
