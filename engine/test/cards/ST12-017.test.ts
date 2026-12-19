/** ST12-017 Plastic Surgery Shot. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, option, pick, V } from './helpers.ts';
import { counterGame, LEADER, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST12-017';
const start = (top: string) => counterGame(ID, { leader: LEADER, deck: [top, V.c4, V.c5] });

describe('ST12-017 Plastic Surgery Shot', () => {
  it('[Counter]: +2000 to a Leader or Character this battle, then plays a revealed cost-2 Character', () => {
    const g = start(V.c2);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(V.c2);
    pick(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([V.c2]);
  });

  it('a revealed card that is not a cost-2 Character is placed at the top or bottom', () => {
    const g = start(V.c3);
    pick(g, [g.leader('p1')]);
    expectDecision(g, 'choose', 'p1');
    option(g, 'bottom');
    expect(zoneIds(g, 'p1', 'deck').at(-1)).toBe(V.c3);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([]);
  });

  it('"up to 1": the power target and the play may both be declined; the revealed card is then placed', () => {
    const g = start(V.c2);
    none(g);
    none(g);
    option(g, 'top');
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(zoneIds(g, 'p1', 'deck')[0]).toBe(V.c2);
  });

  it('QA-ST12 Q6 (as ST12-010): the hand is not "the rest"', () => {
    const g = start(V.c3);
    pick(g, [g.leader('p1')]);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([]);
  });
});
