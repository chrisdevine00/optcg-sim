/** EB01-033 Blueno. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  expectDecision,
  hand,
  none,
  payDon,
  pick,
  play,
  trash,
  V,
} from './helpers.ts';
import { canPick, cardsIn, mk, RED_LEADER, WS5, WS_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-033';

describe('EB01-033 Blueno', () => {
  it('[On Play] DON!! -1, Water Seven Leader: plays a {Water Seven} Character with cost 5 from the hand', () => {
    const g = mk({ leader: WS_LEADER, hand: [ID, WS5, V.c5], trash: [] });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'hand', WS5))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c5))).toBe(false); // not {Water Seven}
    pick(g, [g.find('p1', 'hand', WS5)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID, WS5]);
    expect(hand(g, 'p1')).toEqual([V.c5]);
  });

  it('may also play it from the trash', () => {
    const g = mk({ leader: WS_LEADER, hand: [ID], trash: [WS5] });
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'trash', WS5)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID, WS5]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('"other than [Blueno]": another Blueno (cost 5 is not enough) is not a target; "up to 1" allows none', () => {
    const g = mk({ leader: WS_LEADER, hand: [ID, ID], trash: [WS5] });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false);
    none(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('the cost is cost 5 exactly: a Water Seven Character of cost 4 is not a target', () => {
    const g = mk({ leader: WS_LEADER, hand: [ID, 'OP03-060'], trash: [] });
    play(g, ID);
    accept(g);
    payDon(g);
    const c4 = g.zone('p1', 'hand').find((c) => c.card === 'OP03-060');
    if (c4) expect(canPick(g, c4.instance)).toBe(false);
  });

  it('needs a {Water Seven} Leader; the cost can be declined', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID, WS5] });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
    const h = mk({ leader: WS_LEADER, hand: [ID, WS5] });
    play(h, ID);
    decline(h);
    expect(cardsIn(h, 'p1', 'characters')).toEqual([ID]);
    expectDecision(h, 'main', 'p1');
  });
});
