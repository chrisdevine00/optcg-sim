/**
 * OP06-007 Shanks (Red Character, cost 10, 12000, {FILM}/{The Four Emperors}/{Red-Haired Pirates}).
 * "[On Play] K.O. up to 1 of your opponent's Characters with 10000 power or less."
 */
import { describe, expect, it } from 'vitest';
import {
  activeDon,
  at,
  chars,
  choose,
  chooseNone,
  kind,
  NF,
  offered,
  playFromHand,
  pos,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const SHANKS = 'OP06-007';

function game(p2chars: string[], p1chars: string[] = []) {
  return pos({ hand: [SHANKS], characters: p1chars }, { characters: p2chars });
}

describe('OP06-007 Shanks', () => {
  it('K.O.s the chosen Character with 10000 power (the boundary)', () => {
    const g = game([NF.p10000, NF.p5000]);
    playFromHand(g, SHANKS);
    choose(g, [at(g, 'p2', 'characters', NF.p10000)]);
    expect(chars(g, 'p2')).toEqual([NF.p5000]);
    expect(trash(g, 'p2')).toEqual([NF.p10000]);
  });

  it('a Character with 12000 power is not offered', () => {
    const g = game([NF.p12000, NF.p10000, NF.p5000]);
    playFromHand(g, SHANKS);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([NF.p10000, NF.p5000].sort());
  });

  it('with only a 12000 power Character on the other side nothing can be K.O.\'d', () => {
    const g = game([NF.p12000]);
    playFromHand(g, SHANKS);
    run(g);
    expect(chars(g, 'p2')).toEqual([NF.p12000]);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = game([NF.p10000, NF.p5000]);
    playFromHand(g, SHANKS);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('"up to 1": only one Character is K.O.\'d even when several qualify', () => {
    const g = game([NF.p10000, NF.p5000, NF.p3000]);
    playFromHand(g, SHANKS);
    choose(g, [at(g, 'p2', 'characters', NF.p10000)]);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(kind(g)).toBe('main');
  });

  it('only the opponent\'s Characters are offered, not my own', () => {
    const g = game([NF.p5000], [NF.p3000]);
    playFromHand(g, SHANKS);
    expect(offered(g)).toEqual([NF.p5000]);
  });

  it('DON!! given to an opposing Character add nothing on my turn: a 5000 Character with 6 DON!! is still 5000 and offered', () => {
    const g = game([{ card: NF.p5000, don: 6 } as unknown as string, NF.p4000]);
    playFromHand(g, SHANKS);
    expect(offered(g)).toEqual([NF.p4000, NF.p5000].sort());
  });

  it('Shanks costs 10: all 10 DON!! are used and he stays on the field', () => {
    const g = game([NF.p5000]);
    playFromHand(g, SHANKS);
    run(g, { prefer: [at(g, 'p2', 'characters', NF.p5000)] });
    expect(activeDon(g, 'p1')).toBe(0);
    expect(chars(g)).toEqual([SHANKS]);
  });

  it('with no opposing Characters nothing is asked and Shanks is simply on the field', () => {
    const g = game([]);
    playFromHand(g, SHANKS);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([SHANKS]);
  });
});
