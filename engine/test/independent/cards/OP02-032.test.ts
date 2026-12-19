/**
 * OP02-032 Shishilian (Green Character, cost 2, 3000, Counter +1000, {Minks}).
 * "[On Play] (2) (You may rest the specified number of DON!! cards in your cost area.): Set up to 1
 * of your [Minks] type Characters with a cost of 5 or less as active."
 */
import { describe, expect, it } from 'vitest';
import {
  answer,
  at,
  choose,
  chooseNone,
  dbg,
  decision,
  don,
  GR,
  isRested,
  kind,
  MK,
  N,
  offeredIds,
  payCostDon,
  playFromHand,
  pos,
  rested,
} from './helpers-op02-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const S = 'OP02-032';

/** Play Shishilian and accept the optional 2 DON!! cost, paying from the cost area. */
function playAndPay(g: TestGame) {
  playFromHand(g, S);
  if (kind(g) === 'optional') answer(g, true);
  if (kind(g) === 'choose' && decision(g)?.purpose === 'cost') payCostDon(g, 2);
}

describe('OP02-032 Shishilian', () => {
  it('pay 2 DON!!: sets a rested [Minks] Character with cost 5 as active (total DON!! rested: 2 for the card + 2 for the effect)', () => {
    const g = pos({ hand: [S], characters: [rested(MK.carrot5)] }, {});
    playAndPay(g);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'characters', MK.carrot5)]);
    expect(isRested(g, at(g, 'p1', 'characters', MK.carrot5))).toBe(false);
    expect(don(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('"cost of 5 or less": a cost-6 [Minks] Character is not offered; cost 5 is', () => {
    const g = pos({ hand: [S], characters: [rested(MK.neko6), rested(MK.carrot5)] }, {});
    playAndPay(g);
    expect(offeredIds(g)).toEqual([MK.carrot5, S].sort()); // Shishilian itself is a [Minks] Character with cost 2
  });

  it('only [Minks] type Characters are offered', () => {
    const g = pos(
      { hand: [S], characters: [rested(N.c3), rested(GR.usopp3), rested(MK.pekoms3)] },
      {},
    );
    playAndPay(g);
    expect(offeredIds(g)).toEqual([MK.pekoms3, S].sort());
  });

  it('only your own Characters: an opponent rested [Minks] Character is not offered', () => {
    const g = pos(
      { hand: [S], characters: [rested(MK.carrot2)] },
      { characters: [rested(MK.carrot5)] },
    );
    playAndPay(g);
    expect(offeredIds(g)).toEqual([MK.carrot2, S].sort());
  });

  it('declining the (2) cost: nothing is set active and only the 2 DON!! of the card are rested', () => {
    const g = pos({ hand: [S], characters: [rested(MK.carrot5)] }, {});
    playFromHand(g, S);
    expect(kind(g)).toBe('optional');
    answer(g, false);
    expect(isRested(g, at(g, 'p1', 'characters', MK.carrot5))).toBe(true);
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
  });

  it('with no DON!! left for the cost (2 active, the card costs 2) there is no effect to pay for', () => {
    const g = pos(
      { hand: [S], characters: [rested(MK.carrot5)], costArea: { active: 2, rested: 8 } },
      {},
    );
    playFromHand(g, S);
    if (kind(g) === 'optional') {
      // Offering the optional cost is wrong when it cannot be paid; answering yes must not set anything.
      answer(g, true);
    }
    expect(isRested(g, at(g, 'p1', 'characters', MK.carrot5))).toBe(true);
  });

  it('"up to 1": may choose nothing after paying', () => {
    const g = pos({ hand: [S], characters: [rested(MK.carrot5)] }, {});
    playAndPay(g);
    chooseNone(g);
    expect(isRested(g, at(g, 'p1', 'characters', MK.carrot5))).toBe(true);
  });

  it('sets only one of two rested [Minks] Characters', () => {
    const g = pos({ hand: [S], characters: [rested(MK.carrot5), rested(MK.pekoms3)] }, {});
    playAndPay(g);
    choose(g, [at(g, 'p1', 'characters', MK.pekoms3)]);
    expect(isRested(g, at(g, 'p1', 'characters', MK.pekoms3))).toBe(false);
    expect(isRested(g, at(g, 'p1', 'characters', MK.carrot5))).toBe(true);
  });

  it('with no [Minks] Character to set, paying the cost does nothing useful and the game goes on', () => {
    const g = pos({ hand: [S], characters: [rested(N.c3)] }, {});
    playFromHand(g, S);
    if (kind(g) === 'optional') {
      answer(g, true);
      if (kind(g) === 'choose' && decision(g)?.purpose === 'cost') payCostDon(g, 2);
    }
    if (kind(g) === 'choose') chooseNone(g);
    expect(decision(g)?.kind, dbg(g)).toBe('main');
    expect(isRested(g, at(g, 'p1', 'characters', N.c3))).toBe(true);
  });
});
