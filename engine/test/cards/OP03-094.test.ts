/** OP03-094 Air Door (Event, cost 4). */
import { describe, expect, it } from 'vitest';
import { accept, expectDecision, hand, none, pick, play, trash } from './helpers.ts';
import {
  canPick,
  CP,
  cardsIn,
  CP_LEADER,
  damageGame,
  mk,
  NAVY,
  OTHER_LEADER,
  V,
} from './helpers-op03g4.ts';

const ID = 'OP03-094';
const MAHA = 'OP07-089'; // {CP0} Character, cost 6
const KAKU = 'OP03-080'; // {CP9} Character, cost 5, [On Play] place 2 "CP" cards from your trash ...
const start = (deck: string[], leader = CP_LEADER) => mk({ leader, hand: [ID], deck });

describe('OP03-094 Air Door: [Main]', () => {
  it('with a "CP" Leader: looks at 5, plays up to 1 "CP" Character with a cost of 5 or less, trashes the rest', () => {
    const g = start([V.c1, CP.c5, MAHA, CP.c2, V.c2, V.c3]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', CP.c5))).toBe(true); // cost 5: the boundary
    expect(canPick(g, g.find('p1', 'deck', CP.c2))).toBe(true); // {CP6}
    expect(canPick(g, g.find('p1', 'deck', MAHA))).toBe(false); // cost 6
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false); // not "CP"
    pick(g, [g.find('p1', 'deck', CP.c5)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([CP.c5]);
    expect(g.card(g.find('p1', 'characters', CP.c5)).rested).toBe(false);
    expect(trash(g, 'p1').sort()).toEqual([ID, V.c1, MAHA, CP.c2, V.c2].sort());
    expect(cardsIn(g, 'p1', 'deck')).toEqual([V.c3]); // only the top 5 were looked at
  });

  it('QA-OP03 Q38: the [On Play] of the played Character waits until the rest are trashed', () => {
    const g = start([KAKU, CP.c2, CP.c3, V.c1, V.c2, V.c3]);
    play(g, ID);
    pick(g, [g.find('p1', 'deck', KAKU)]);
    // Kaku's [On Play] asks to place 2 "CP" cards from the trash: the two trashed {CP} cards are there.
    accept(g);
    expect(trash(g, 'p1')).toContain(CP.c2);
    expect(trash(g, 'p1')).toContain(CP.c3);
  });

  it('"up to 1": may play nothing; all 5 cards are trashed', () => {
    const g = start([CP.c2, CP.c3, V.c1, V.c2, V.c3, V.c4]);
    play(g, ID);
    none(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toHaveLength(6); // the Event and the 5 cards
  });

  it('no eligible card among the 5: the look is shown (max 0) and all are trashed', () => {
    const g = start([V.c1, V.c2, V.c3, V.c4, V.c5]);
    play(g, ID);
    expect(expectDecision(g, 'choose', 'p1').max).toBe(0);
    g.act({ type: 'done' });
    expect(trash(g, 'p1')).toHaveLength(6);
  });

  it('the Leader check is an effect condition: with another Leader nothing is looked at', () => {
    const g = start([CP.c3, V.c1], OTHER_LEADER);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(cardsIn(g, 'p1', 'deck')).toHaveLength(2);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});

describe('OP03-094 Air Door: [Trigger]', () => {
  it('plays up to 1 black Character with a cost of 3 or less from the trash', () => {
    const g = damageGame(
      ID,
      { leader: OTHER_LEADER, trash: [NAVY.c3, CP.c4, V.c1, NAVY.c2] },
      {},
    );
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'trash', NAVY.c3))).toBe(true); // cost 3: the boundary
    expect(canPick(g, g.find('p1', 'trash', NAVY.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', CP.c4))).toBe(false); // cost 4
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false); // not black
    pick(g, [g.find('p1', 'trash', NAVY.c3)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([NAVY.c3]);
  });

  it('"up to 1": may play nothing', () => {
    const g = damageGame(ID, { leader: OTHER_LEADER, trash: [NAVY.c3] }, {});
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
  });
});
