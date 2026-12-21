/**
 * P-072 Ryuma (Green Character, cost 4, 6000, {MONSTERS}).
 * "[On Play]/[On K.O.] Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  choose,
  chooseNone,
  endBattle,
  kind,
  lightning,
  LD,
  offered,
  playFromHand,
  pos,
  VN,
} from './helpers-prest-ind-g1.ts';

const R = 'P-072';

describe('P-072 Ryuma', () => {
  it('[On Play] offers only opponent Characters with cost 4 or less (cost 5 is not offered)', () => {
    const g = pos({ hand: [R] }, { characters: [VN.c1, VN.c4, VN.c5] });
    playFromHand(g, R);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c4].sort());
  });

  it('[On Play] rests the chosen Character (cost 4 boundary) and leaves the others active', () => {
    const g = pos({ hand: [R] }, { characters: [VN.c4, VN.c1] });
    playFromHand(g, R);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c4)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', VN.c1)).rested).toBe(false);
  });

  it('"up to 1": may rest nothing', () => {
    const g = pos({ hand: [R] }, { characters: [VN.c1] });
    playFromHand(g, R);
    chooseNone(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c1)).rested).toBe(false);
  });

  it('only one Character is rested (max 1)', () => {
    const g = pos({ hand: [R] }, { characters: [VN.c1, VN.c2] });
    playFromHand(g, R);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c2)).rested).toBe(false);
    expect(atMain(g)).toBe(true);
  });

  it('no opponent Character with cost 4 or less: nothing to choose, play completes', () => {
    const g = pos({ hand: [R] }, { characters: [VN.c5] });
    playFromHand(g, R);
    expect(kind(g)).toBe('main');
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).rested).toBe(false);
  });

  it('[On K.O.] in battle rests an opponent Character with cost 4 or less', () => {
    const g = pos(
      { characters: [{ card: R, rested: true }] },
      { characters: [VN.c4, VN.c3] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c4),
      target: at(g, 'p1', 'characters', R),
    });
    endBattle(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).rested).toBe(true);
  });

  it("[On K.O.] also fires when an opponent's effect K.O.s Ryuma", () => {
    const g = pos(
      { characters: [R] },
      { leader: LD.kaido, hand: ['OP09-077'], characters: [VN.c2, VN.c5] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', R));
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([VN.c2]);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c2)).rested).toBe(true);
  });

  it('[On K.O.] does not fire when Ryuma survives', () => {
    const g = pos(
      { characters: [{ card: R, rested: true }] },
      { characters: ['OP01-006', VN.c1] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', 'OP01-006'),
      target: at(g, 'p1', 'characters', R),
    });
    endBattle(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c1)).rested).toBe(false);
  });
});
