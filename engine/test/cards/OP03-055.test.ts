/** OP03-055 Gum-Gum Giant Gavel. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  decline,
  endCounter,
  expectDecision,
  hand,
  none,
  pick,
  takeDamage,
  trash,
  V,
} from './helpers.ts';
import { canPick, ca, counterStep, damageGame, RED_LEADER, useCounter } from './helpers-op03g3.ts';

const ID = 'OP03-055';
const DECK = [V.c1, V.c2, V.c3, V.c4];
const start = (handCards: string[] = [ID, BLUE]) =>
  counterStep({ leader: RED_LEADER, hand: handCards, deck: DECK, costArea: ca(3) }, {}, V.c5);

describe('OP03-055 Gum-Gum Giant Gavel', () => {
  it('[Counter] trash 1 card from your hand: Leader +4000 during this battle, then you may trash 2 from the top of your deck', () => {
    const g = start();
    useCounter(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    if (g.legal().some((a) => a.type === 'pick')) pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    accept(g); // the optional deck trash
    expect(trash(g, 'p1')).toEqual(expect.arrayContaining([BLUE, ID, V.c1, V.c2]));
    expect(trash(g, 'p1')).toHaveLength(4);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
    endCounter(g);
    expect(g.life('p1')).toBe(3); // 9000 stops the 7000 attacker
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('QA-OP03 Q27: you may give the +4000 and decline the deck trash', () => {
    const g = start();
    useCounter(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    if (g.legal().some((a) => a.type === 'pick')) pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    decline(g);
    expect(g.zone('p1', 'deck')).toHaveLength(4);
    expect(trash(g, 'p1')).toEqual(expect.arrayContaining([BLUE, ID]));
  });

  it('declining the hand cost gives neither the power nor the deck trash (audit R18)', () => {
    const g = start();
    useCounter(g, ID);
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.zone('p1', 'deck')).toHaveLength(4);
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });

  it('with no other card in hand the cost cannot be paid', () => {
    const g = start([ID]);
    useCounter(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger] returns up to 1 Character with a cost of 4 or less (either side) to its owner’s hand', () => {
    const g = damageGame(
      ID,
      { leader: RED_LEADER, characters: [V.c4, V.c5] },
      { characters: [V.c2] },
    );
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(hand(g, 'p2')).toEqual([V.c2]);
    takeDamage(g);
  });

  it('[Trigger] "up to 1": may return nothing', () => {
    const g = damageGame(ID, { leader: RED_LEADER, characters: [V.c2] });
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });
});
