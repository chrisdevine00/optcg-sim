/** OP03-076 Rob Lucci (Leader). QA-OP03 Q31, Q32. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, expectDecision, hand, pick, trash, V } from './helpers.ts';
import { finishBattle, koByEffect, mk, OPP, PLAIN_BLUE, rested } from './helpers-op03g1.ts';

const ID = 'OP03-076';
const pos = (p1: object = {}, p2: object = {}, extra: object = {}) =>
  mk(
    { leader: { card: ID, rested: true }, hand: [V.c1, V.c2, V.c3], ...p1 },
    { leader: PLAIN_BLUE, characters: [V.c4, V.c5], ...p2 },
    extra,
  );

describe('OP03-076 Rob Lucci', () => {
  it("[Your Turn][Once Per Turn]: when your opponent's Character is K.O.'d, trash 2 cards from your hand: set this Leader as active (Q32: the trash is paid at the K.O.)", () => {
    const g = pos();
    koByEffect(g, 'p2', V.c4);
    expect(hand(g, 'p1')).toHaveLength(3); // nothing paid before the K.O.
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(trash(g, 'p1').sort()).toEqual([V.c1, V.c2].sort());
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('Q31: declining does not spend the Once Per Turn: the next K.O. offers it again', () => {
    const g = pos();
    koByEffect(g, 'p2', V.c4);
    decline(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(hand(g, 'p1')).toHaveLength(3);
    koByEffect(g, 'p2', V.c5);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('once it was used, a second K.O. in the same turn offers nothing', () => {
    const g = pos({ hand: [V.c1, V.c2, V.c3, V.c4] });
    koByEffect(g, 'p2', V.c4);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    koByEffect(g, 'p2', V.c5);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it("not on the opponent's turn", () => {
    const g = pos({}, {}, OPP);
    koByEffect(g, 'p2', V.c4);
    expect(dec(g)?.kind).not.toBe('optional');
  });

  it('only for an opposing Character: one of your own K.O.’d Characters does not trigger it', () => {
    const g = pos({ characters: [V.c3] });
    koByEffect(g, 'p1', V.c3);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toHaveLength(3);
  });

  it('a battle K.O. counts too', () => {
    const g = pos({ leader: ID, characters: [V.c3] }, { characters: [rested(V.c1)] });
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', V.c3),
      target: g.find('p2', 'characters', V.c1),
    });
    finishBattle(g);
    expectDecision(g, 'optional', 'p1');
  });

  it('with fewer than 2 cards in hand the cost cannot be paid: the prompt cannot be accepted, the hand is untouched and the Leader stays rested', () => {
    const g = pos({ hand: [V.c1] });
    koByEffect(g, 'p2', V.c4);
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });
});
