/** OP01-079 Ms. All Sunday. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, trash } from './helpers.ts';
import {
  AKP_L,
  BW_EVENT,
  BW_L,
  canBlockWith,
  canPick,
  inert,
  koByEffect,
  mk,
  OTHER_L,
  p2Attacks,
  PLAIN_EVENT,
  V,
} from './helpers-op01g4.ts';

const ID = 'OP01-079';
const koed = (leader: string, trashCards: string[]) => {
  const g = mk({ leader, characters: [ID], trash: trashCards });
  inert(g, ...trashCards.filter((c) => c === BW_EVENT || c === PLAIN_EVENT));
  koByEffect(g, ID);
  return g;
};

describe('OP01-079 Ms. All Sunday', () => {
  it('[On K.O.]: with a {Baroque Works} Leader, adds up to 1 Event from your trash to your hand', () => {
    const g = koed(BW_L, [PLAIN_EVENT, V.c1]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'trash', PLAIN_EVENT))).toBe(true); // any Event, not only {Baroque Works}
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false); // a Character
    pick(g, [g.find('p1', 'trash', PLAIN_EVENT)]);
    expect(hand(g, 'p1')).toEqual([PLAIN_EVENT]);
    expect(trash(g, 'p1')).toContain(V.c1);
  });

  it('"up to 1": may take nothing', () => {
    const g = koed(BW_L, [BW_EVENT]);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('with another Leader type nothing happens', () => {
    const g = koed(OTHER_L, [PLAIN_EVENT]);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toEqual([]);
    const h = koed(AKP_L, [PLAIN_EVENT]);
    expectDecision(h, 'main', 'p1');
  });

  it('with no Event in the trash (a public zone) nothing is asked and nothing is added', () => {
    const g = koed(BW_L, [V.c1, V.c2]);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Blocker]: can block an attack on your Leader', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c4);
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
});
