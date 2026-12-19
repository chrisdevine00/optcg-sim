/**
 * OP01-040 Kin'emon (Green Character, cost 6, 6000, Slash, {Land of Wano}/{The Akazaya Nine}).
 * "[On Play] If your Leader is [Kouzuki Oden], play up to 1 "The Akazaya Nine" type Character card with a cost
 * of 3 or less from your hand. [DON!! x1] [When Attacking] [Once Per Turn] Set up to 1 of your "The Akazaya
 * Nine" type Character cards with a cost of 3 or less as active."
 * Official Q&A: with a Leader that is not [Kouzuki Oden] the card can be played; nothing happens from [On Play].
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  chars,
  choices,
  choose,
  chooseNone,
  closeEmptyPick,
  donOf,
  endBattle,
  hand,
  kind,
  LD1,
  playFromHand,
  pos,
  restedOf,
  run,
  SC1,
} from './helpers-op01-ind-g2.ts';

const K = 'OP01-040';
const DOJI = 'OP01-032'; // Ashura Doji: Green, cost 3, {Akazaya Nine}
const rested = (card: string) => ({ card, rested: true });

function onPlay(leader: string, hand: string[]) {
  const g = pos({ leader, hand: [K, ...hand] });
  playFromHand(g, K);
  return g;
}

describe('OP01-040 Kin’emon', () => {
  it('[On Play] with [Kouzuki Oden] as Leader: plays an Akazaya Nine Character with cost 3 or less from hand', () => {
    const g = onPlay(LD1.oden, [SC1.akaza2]);
    choose(g, [at(g, 'p1', 'hand', SC1.akaza2)]);
    expect(chars(g).sort()).toEqual([K, SC1.akaza2].sort());
    expect(hand(g)).toEqual([]);
  });

  it('the Character is played for free: only Kin’emon’s own 6 DON!! are rested', () => {
    const g = onPlay(LD1.oden, [SC1.akaza2]);
    choose(g, [at(g, 'p1', 'hand', SC1.akaza2)]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 6 });
  });

  it('the Leader can be the other card named [Kouzuki Oden] too (EB01-001)', () => {
    const g = onPlay('EB01-001', [SC1.akaza2]);
    expect(kind(g)).toBe('choose');
  });

  it('Q&A: with a Leader that is not [Kouzuki Oden] the card is played and nothing happens', () => {
    const g = onPlay('ST01-001', [SC1.akaza2]);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([K]);
    expect(hand(g)).toEqual([SC1.akaza2]);
  });

  it('only Akazaya Nine Characters with cost 3 or less are offered (not cost 6, not other Land of Wano Characters)', () => {
    const g = onPlay(LD1.oden, [SC1.akaza2, DOJI, SC1.akaza6, SC1.wano1, SC1.wano3]);
    const offered = choices(g).sort();
    expect(offered).toEqual([at(g, 'p1', 'hand', SC1.akaza2), at(g, 'p1', 'hand', DOJI)].sort());
  });

  it('"up to 1": only one is played even when two qualify', () => {
    const g = onPlay(LD1.oden, [SC1.akaza2, DOJI]);
    choose(g, [at(g, 'p1', 'hand', DOJI)]);
    expect(chars(g).sort()).toEqual([DOJI, K].sort());
    expect(hand(g)).toEqual([SC1.akaza2]);
  });

  it('"up to 1": may play nothing', () => {
    const g = onPlay(LD1.oden, [SC1.akaza2]);
    chooseNone(g);
    expect(chars(g)).toEqual([K]);
    expect(hand(g)).toEqual([SC1.akaza2]);
  });

  it('with no qualifying card in hand nothing is asked', () => {
    const g = onPlay(LD1.oden, [SC1.akaza6, SC1.wano1]);
    expect(choices(g)).toEqual([]);
    closeEmptyPick(g);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([K]);
  });

  it('[When Attacking] with 1 DON!!: sets a rested Akazaya Nine Character with cost 3 or less active', () => {
    const g = pos({ characters: [{ card: K, don: 1 }, rested(SC1.akaza2)] });
    attack(g, at(g, 'p1', 'characters', K), g.leader('p2'));
    const target = at(g, 'p1', 'characters', SC1.akaza2);
    choose(g, [target]);
    expect(restedOf(g, target)).toBe(false);
  });

  it('[When Attacking] needs no [Kouzuki Oden] Leader and does not set cost 4+ or non-Akazaya Characters', () => {
    const g = pos({
      characters: [{ card: K, don: 1 }, rested(SC1.akaza2), rested(SC1.akaza6), rested(SC1.wano1)],
    });
    attack(g, at(g, 'p1', 'characters', K), g.leader('p2'));
    expect(choices(g)).toEqual([at(g, 'p1', 'characters', SC1.akaza2)]);
  });

  it('[When Attacking] without DON!! given does nothing', () => {
    const g = pos({ characters: [K, rested(SC1.akaza2)] });
    attack(g, at(g, 'p1', 'characters', K), g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
    run(g, { max: 3 });
    expect(restedOf(g, at(g, 'p1', 'characters', SC1.akaza2))).toBe(true);
  });

  it('[When Attacking] "up to 1": only one of two rested Akazaya Nine Characters is set active', () => {
    const g = pos({ characters: [{ card: K, don: 1 }, rested(SC1.akaza2), rested(DOJI)] });
    attack(g, at(g, 'p1', 'characters', K), g.leader('p2'));
    const [a, b] = [at(g, 'p1', 'characters', SC1.akaza2), at(g, 'p1', 'characters', DOJI)];
    choose(g, [a]);
    endBattle(g);
    expect(restedOf(g, a)).toBe(false);
    expect(restedOf(g, b)).toBe(true);
  });
});
