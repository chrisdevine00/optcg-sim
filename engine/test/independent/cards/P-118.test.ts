/**
 * P-118 Lilith (Yellow Character, cost 6, 6000, Counter +1000, {Egghead}/{Scientist}).
 * "[On Play] If your Leader has the {Egghead} type, play up to 1 {Egghead} type Character card or
 *  Character card with a [Trigger], with a cost of 5 or less from your hand."
 *
 * Scenery: ST29-001 Luffy (Yellow Leader, {Egghead}); ST21-013 Vegapunk (Egghead, cost 1, 3000);
 * ST29-010 Franky (Egghead, cost 5, 6000); ST29-006 Stussy (Egghead, cost 6, 7000);
 * OP05-105 Satori (cost 5, 5000, [Trigger], not Egghead); OP16-105 Gecko Moria (cost 6, 7000, [Trigger],
 * not Egghead); OP01-009 Carrot (cost 2, 3000, [Trigger], not Egghead); OP01-023 Marco (no Trigger, not Egghead).
 */
import { describe, expect, it } from 'vitest';
import {
  atMain,
  canFinish,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  VN,
} from './helpers-st37-38.ts';

const LIL = 'P-118';
const EGG_LEADER = 'ST29-001';
const E1 = 'ST21-013';
const E5 = 'ST29-010';
const E6 = 'ST29-006';
const T5 = 'OP05-105';
const T6 = 'OP16-105';
const T2 = 'OP01-009';

describe('P-118 Lilith', () => {
  it('Egghead Leader: offers Egghead Characters or Characters with [Trigger], cost 5 or less (5 yes, 6 no)', () => {
    const g = pos({ leader: EGG_LEADER, hand: [LIL, E1, E5, E6, T5, T6, T2, VN.c3] }, {});
    playFromHand(g, LIL);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([E1, E5, T2, T5].sort());
  });

  it('plays the chosen Egghead Character', () => {
    const g = pos({ leader: EGG_LEADER, hand: [LIL, E5, T5] }, {});
    playFromHand(g, LIL);
    choose(g, [g.find('p1', 'hand', E5)]);
    expect(chars(g).sort()).toEqual([E5, LIL].sort());
    expect(hand(g)).toEqual([T5]);
  });

  it('plays a non-Egghead Character that has a [Trigger]', () => {
    const g = pos({ leader: EGG_LEADER, hand: [LIL, T5] }, {});
    playFromHand(g, LIL);
    choose(g, [g.find('p1', 'hand', T5)]);
    expect(chars(g).sort()).toEqual([LIL, T5].sort());
  });

  it('"up to 1": may play nothing', () => {
    const g = pos({ leader: EGG_LEADER, hand: [LIL, E5] }, {});
    playFromHand(g, LIL);
    chooseNone(g);
    expect(chars(g)).toEqual([LIL]);
    expect(hand(g)).toEqual([E5]);
  });

  it('only one card is played, not two', () => {
    const g = pos({ leader: EGG_LEADER, hand: [LIL, E5, T5] }, {});
    playFromHand(g, LIL);
    choose(g, [g.find('p1', 'hand', E5)]);
    expect(atMain(g)).toBe(true);
    expect(chars(g)).toHaveLength(2);
  });

  it('a non-Egghead Leader: nothing happens and nothing is asked', () => {
    const g = pos({ leader: LD.luffy, hand: [LIL, E5, T5] }, {});
    playFromHand(g, LIL);
    expect(atMain(g)).toBe(true);
    expect(chars(g)).toEqual([LIL]);
    expect(hand(g).sort()).toEqual([E5, T5].sort());
  });

  it('Egghead Leader but nothing eligible in hand (cost 6 Egghead, a non-Trigger non-Egghead): nothing is played', () => {
    const g = pos({ leader: EGG_LEADER, hand: [LIL, E6, T6, VN.c3] }, {});
    playFromHand(g, LIL);
    if (kind(g) === 'choose' && canFinish(g)) chooseNone(g);
    expect(atMain(g)).toBe(true);
    expect(chars(g)).toEqual([LIL]);
  });
});
