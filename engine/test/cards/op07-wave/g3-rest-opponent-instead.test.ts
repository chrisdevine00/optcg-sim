/**
 * OP-07 wave, G3: a replacement payload that rests an opponent's Character (OP07-029 Basil
 * Hawkins: "If this Character would be removed from the field by your opponent's effect, you may
 * rest 1 of your opponent's Characters instead"). The payload is a payable cost: with no opponent
 * Character that can be rested the replacement is not offered (QA-OP07 Q12), and a Character that
 * cannot be rested cannot be chosen (Q33). The rest is an effect of the payer (reading R2 of the
 * OP-07 audit): "cannot be rested by your opponent's effects" protects a Character, and a "rested by
 * your opponent's effect" watcher sees it. The opponent's own "would be rested" replacement is
 * offered against it (owner, OP-07.21, 2026-12-21).
 * Planted on vanilla cards; each test fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../../src/testing.ts';
import { accept, BLUE, dec, game, hand, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const REST_OPP = { rest: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } };
/** "If this Character would be removed from the field by your opponent's effect, you may rest 1 of your opponent's Characters instead." */
const shield = {
  id: 'r',
  kind: 'replacement',
  oncePerTurn: true,
  replaces: {
    leaveField: { from: 'characters', owner: 'you', filter: { isSelf: true } },
    cause: 'opponentEffect',
  },
  optional: true,
  instead: [REST_OPP],
} as unknown as Ability;
/** On p2's Characters: "when this Character is rested by your opponent's effect, draw 1 card". */
const watcher = {
  id: 'w',
  kind: 'auto',
  when: [{ event: 'rested', owner: 'you', filter: { isSelf: true }, by: 'opponentEffect' }],
  effect: [{ do: { draw: 1 } }],
} as unknown as Ability;

/** p1 has the probe BLUE; p2 has `p2Chars`. */
const mk = (p2Chars: Parameters<typeof game>[1]['characters'] = [V.c2]) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE], costArea: { active: 2, rested: 0 } },
    { leader: PLAIN_PURPLE, characters: p2Chars, costArea: { active: 2, rested: 0 } },
  );
  g.state = withAbilities(g.state, BLUE, [shield]);
  return g;
};
type G = ReturnType<typeof mk>;
const probe = (g: G) => g.find('p1', 'characters', BLUE);
/** p2's effect K.O.s the probe. */
const koByOpp = (g: G) => {
  const step = applyOp(g.state, { op: 'ko', card: probe(g), by: 'p2' });
  g.state = step.state;
  g.events.push(...step.events);
};
const guard = (g: G, card: string) => {
  const step = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'cannotBeRested',
      scope: 'opponentEffect',
      target: card,
      duration: { kind: 'thisTurn', turn: 3 },
      controller: 'p2',
    },
  });
  g.state = step.state;
};
const onField = (g: G, p: 'p1' | 'p2', card: string) =>
  g.zone(p, 'characters').some((c) => c.card === card);

describe('G3 a replacement that rests an opponent’s Character', () => {
  it('validates; outside a replacement, or on the DON!! area, it is refused', () => {
    expectValid([shield]);
    expect(
      errorsOf({
        id: 'a',
        kind: 'activate',
        when: 'activateMain',
        cost: [REST_OPP],
        effect: [{ do: { draw: 1 } }],
      }),
    ).not.toEqual([]);
    expect(
      errorsOf({
        ...shield,
        instead: [{ rest: { from: 'donCostArea', owner: 'opponent', pick: { exactly: 1 } } }],
      }),
    ).not.toEqual([]);
  });

  it('with an active opponent Character: offered, the Character is rested and the probe stays', () => {
    const g = mk();
    koByOpp(g);
    expect(dec(g)).toMatchObject({ kind: 'optional', player: 'p1' });
    accept(g);
    expect(onField(g, 'p1', BLUE)).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
  });

  it('with no active opponent Character it is not offered (QA-OP07 Q12)', () => {
    for (const chars of [[], [{ card: V.c2, rested: true }]] as const) {
      const g = mk([...chars]);
      koByOpp(g);
      expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
      expect(onField(g, 'p1', BLUE)).toBe(false);
    }
  });

  it('a Character that cannot be rested by your opponent’s effects is not a candidate (QA-OP07 Q33)', () => {
    const only = mk();
    guard(only, only.find('p2', 'characters', V.c2));
    koByOpp(only);
    expect(onField(only, 'p1', BLUE)).toBe(false); // not offered: nothing can be rested

    const two = mk([V.c2, V.c3]);
    guard(two, two.find('p2', 'characters', V.c2));
    koByOpp(two);
    accept(two);
    // The one candidate is rested without a choice; the guarded Character stays active.
    expect(two.card(two.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(two.card(two.find('p2', 'characters', V.c2)).rested).toBe(false);
    expect(onField(two, 'p1', BLUE)).toBe(true);
  });

  it('owner (OP-07.21, 2026-12-21): the opponent’s own "would be rested" replacement is offered against the rest; the probe stays saved', () => {
    const g = mk([V.c2, V.c3]);
    g.state = withAbilities(g.state, V.c2, [
      {
        id: 's',
        kind: 'replacement',
        replaces: {
          rest: { from: 'characters', owner: 'you', filter: { isSelf: true } },
          cause: 'opponentCharacterEffect',
        },
        optional: true,
        instead: [
          {
            rest: {
              from: 'characters',
              owner: 'you',
              filter: { all: [{ not: { isSelf: true } }, { state: 'active' }] },
              pick: { exactly: 1 },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    koByOpp(g);
    accept(g);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c2) });
    // p2 is offered V.c2's replacement and rests V.c3 instead (the only other active Character).
    expect(dec(g)).toMatchObject({ kind: 'optional', player: 'p2' });
    accept(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    // The probe's replacement was applied: it stays.
    expect(onField(g, 'p1', BLUE)).toBe(true);
  });

  it('the rest is by the payer’s effect: the opponent’s "rested by your opponent’s effect" watcher fires', () => {
    const g = mk();
    g.state = withAbilities(g.state, V.c2, [watcher]);
    const before = hand(g, 'p2').length;
    koByOpp(g);
    accept(g);
    expect(hand(g, 'p2')).toHaveLength(before + 1);
    const rested = g.events.find((e) => e.type === 'Rested');
    expect(rested?.reason).toBe('effect');
  });
});
