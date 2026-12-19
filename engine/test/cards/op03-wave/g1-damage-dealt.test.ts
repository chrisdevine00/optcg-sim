/**
 * OP-03 wave, G1: "When this Character's attack deals damage to your opponent's Life" and "When you
 * deal damage to your opponent's Life" (OP03-040, -041, -043, -047, -051). `damageDealt` fires at
 * the first Life card a battle damage takes, once per damage, and its effects resolve before that
 * card's [Trigger] decision (QA-OP03 Q16, Q17, Q20, Q21). Planted on vanilla cards; each test but
 * the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { applyOp, withAbilities, withKeywords, type Ability } from '../../../src/testing.ts';
import { dec, expectDecision, game, hand, PLAIN_BLUE, PLAIN_PURPLE, trash, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const watcher = (when: object = { event: 'damageDealt', attacker: 'self' }) =>
  ({ id: 'w', kind: 'auto', when: [when], effect: [{ do: { draw: 1 } }] }) as unknown as Ability;

const mk = (when?: object, p2: object = {}) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [V.c7, V.c6] },
    { leader: PLAIN_BLUE, characters: [{ card: V.c1, rested: true }], ...p2 },
  );
  g.state = withAbilities(g.state, V.c7, [watcher(when)]);
  return g;
};
type G = ReturnType<typeof mk>;
const attack = (g: G, attacker: string | null, target: 'leader' | string = 'leader') => {
  g.act({
    type: 'attack',
    attacker: attacker ? g.find('p1', 'characters', attacker) : g.leader('p1'),
    target: target === 'leader' ? g.leader('p2') : g.find('p2', 'characters', target),
  });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
};

describe('G1 "when ... deals damage to your opponent\'s Life"', () => {
  it('validates; refuses another attacker value and an owner', () => {
    expectValid([watcher()]);
    expectValid([watcher({ event: 'damageDealt' })]);
    expect(errorsOf(watcher({ event: 'damageDealt', attacker: 'other' }))).not.toEqual([]);
    expect(errorsOf(watcher({ event: 'damageDealt', owner: 'you' }))).not.toEqual([]);
  });

  it('the watcher attacks the Leader and wins: its effect resolves before the [Trigger] decision', () => {
    const g = mk();
    attack(g, V.c7);
    // The draw is done and the Life card is still waiting on its decision.
    expect(hand(g, 'p1')).toHaveLength(1);
    expectDecision(g, 'trigger', 'p2');
    expect(g.zone('p2', 'life')).toHaveLength(3);
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('a [Double Attack] fires it once, at the first Life card (QA-OP03 Q20)', () => {
    const g = mk();
    g.state = withKeywords(g.state, V.c7, ['Double Attack']);
    attack(g, V.c7);
    expect(hand(g, 'p1')).toHaveLength(1);
    g.act({ type: 'trigger', activate: false });
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p2', 'life')).toHaveLength(1);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('a [Banish] damage counts: the Life card is trashed and the effect resolves', () => {
    const g = mk();
    g.state = withKeywords(g.state, V.c7, ['Banish']);
    attack(g, V.c7);
    expect(trash(g, 'p2')).toHaveLength(1);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it("another attacker does not fire `attacker: 'self'`; without it any of your attacks does (Q18)", () => {
    const g = mk();
    attack(g, V.c6);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toHaveLength(0);
    const h = mk({ event: 'damageDealt' });
    attack(h, null);
    expect(hand(h, 'p1')).toHaveLength(1);
    expectDecision(h, 'trigger', 'p2');
  });

  it("effect damage, a Character K.O.'d in battle and a damage at 0 Life do not fire it (Q19)", () => {
    const g = mk({ event: 'damageDealt' });
    g.state = applyOp(g.state, { op: 'damage', player: 'p2', n: 1, by: 'p1' }).state;
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toHaveLength(0);
    attack(g, V.c7, V.c1);
    expect(trash(g, 'p2')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toHaveLength(0);
    const z = mk(undefined, { life: [] });
    attack(z, V.c7);
    expect(queries.result(z.state)).toMatchObject({ winner: 'p1' });
    expect(hand(z, 'p1')).toHaveLength(0);
  });
});
