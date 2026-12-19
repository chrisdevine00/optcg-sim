/**
 * OP01-048 Nekomamushi (Green Character, cost 2, 3000, Counter +1000, {Land of Wano}/{Minks}/{The Akazaya Nine}).
 * Card text: "[On Play] Rest up to 1 of your opponent's Characters with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  kind,
  pos,
  playFromHand,
  VN,
  LD,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-048';
const isRested = (g: ReturnType<typeof pos>, card: string, nth = 0) =>
  g.card(at(g, 'p2', 'characters', card, nth)).rested;
const offeredCards = (g: ReturnType<typeof pos>) =>
  g
    .legal()
    .flatMap((a) =>
      a.type === 'pick' && typeof a.choice === 'string' ? [g.card(a.choice).card] : [],
    )
    .sort();

describe('OP01-048 Nekomamushi', () => {
  it('rests an opponent Character with cost 3 or less (cost 3 is the boundary)', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(isRested(g, VN.c3)).toBe(true);
  });

  it('offers cost 1 to 3 Characters, not cost 4 or more', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1, VN.c3, VN.c4, VN.c5] });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([VN.c1, VN.c3].sort());
  });

  it('does not rest a cost 4 Character even when it is the only one', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] });
    playFromHand(g, U);
    if (kind(g) === 'choose') chooseNone(g);
    expect(isRested(g, VN.c4)).toBe(false);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('"up to 1": only the chosen Character is rested', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c2, VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(isRested(g, VN.c2)).toBe(true);
    expect(isRested(g, VN.c3)).toBe(false);
  });

  it('"up to 1": may rest nothing', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c2] });
    playFromHand(g, U);
    chooseNone(g);
    expect(isRested(g, VN.c2)).toBe(false);
  });

  it('own Characters are not offered', () => {
    const g = pos({ hand: [U], characters: [VN.c1] }, { characters: [VN.c2] });
    playFromHand(g, U);
    expect(offeredCards(g)).toEqual([VN.c2]);
  });

  it('the opponent’s Leader is not a target (Characters only)', () => {
    const g = pos({ hand: [U] }, { leader: LD.kid, characters: [] });
    playFromHand(g, U);
    expect(kind(g)).not.toBe('choose');
    expect(g.card(g.leader('p2')).rested).toBe(false);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('Nekomamushi itself stays active on the field', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g)).toEqual([U]);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(false);
  });
});
