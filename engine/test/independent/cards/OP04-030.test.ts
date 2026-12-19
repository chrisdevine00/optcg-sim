/**
 * OP04-030 Trebol (Green Character, cost 6, 6000, <Special>, {Donquixote Pirates}).
 * "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 5 or less.
 * [On Your Opponent's Attack] (2) (You may rest the specified number of DON!! cards in your cost
 * area.): Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  answer,
  at,
  choose,
  chooseNone,
  decision,
  don,
  isRested,
  kind,
  offeredIds,
  p2AttacksLeader,
  playFromHand,
  pos,
  rested,
  S,
  skipUnusable,
} from './helpers-op04-ind-g2.ts';

const T = 'OP04-030';

describe('OP04-030 Trebol [On Play]', () => {
  it('K.O.s a rested opposing Character with cost 5 (boundary)', () => {
    const g = pos({ hand: [T] }, { characters: [rested(S.c5)] });
    playFromHand(g, T);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', S.c5)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([S.c5]);
  });

  it('offers only RESTED Characters with cost 5 or less (not active ones, not cost 6)', () => {
    const g = pos({ hand: [T] }, { characters: [rested(S.c3), S.c4, rested(S.c6), rested(S.c5)] });
    playFromHand(g, T);
    expect(offeredIds(g)).toEqual([S.c3, S.c5].sort());
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = pos({ hand: [T] }, { characters: [rested(S.c5)] });
    playFromHand(g, T);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('K.O.s only one of two rested Characters', () => {
    const g = pos({ hand: [T] }, { characters: [rested(S.c5), rested(S.c4)] });
    playFromHand(g, T);
    choose(g, [at(g, 'p2', 'characters', S.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([S.c5]);
  });

  it('with only active opposing Characters nothing can be K.O.’d', () => {
    const g = pos({ hand: [T] }, { characters: [S.c3] });
    playFromHand(g, T);
    if (kind(g) === 'choose') {
      expect(offeredIds(g)).toEqual([]);
      chooseNone(g);
    }
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(decision(g)?.kind).toBe('main');
  });
});

describe('OP04-030 Trebol [On Your Opponent’s Attack]', () => {
  function underAttack(p1 = {}, extra: string[] = []) {
    const g = pos({ characters: [T], ...p1 }, { characters: [S.c7, ...extra] }, 'p2');
    p2AttacksLeader(g, S.c7);
    return g;
  }

  it('pays 2 and rests an opposing Character with cost 4 or less (cost 5 not offered)', () => {
    const g = underAttack({}, [S.c4, S.c5]);
    expect(kind(g)).toBe('optional');
    answer(g, true);
    expect(offeredIds(g)).toEqual([S.c4]);
    choose(g, [at(g, 'p2', 'characters', S.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(true);
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
  });

  it('declining spends nothing', () => {
    const g = underAttack({}, [S.c4]);
    answer(g, false);
    expect(don(g, 'p1')).toEqual({ active: 10, rested: 0 });
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(false);
  });

  it('needs 2 active DON!!', () => {
    const g = underAttack({ costArea: { active: 1, rested: 9 } }, [S.c4]);
    skipUnusable(g, 'p1');
    expect(kind(g)).toBe('block');
  });
});
