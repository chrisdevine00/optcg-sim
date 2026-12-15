/**
 * P-135 Monkey.D.Luffy (Green Character, cost 5, 5000, Counter +1000, {Straw Hat Crew}).
 * "[Blocker] [On Play] Rest up to 1 of your opponent's Characters with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  blockWith,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  kind,
  offered,
  playFromHand,
  pos,
  SHRINK,
  VN,
} from './helpers-st37-38.ts';

const L = 'P-135';

describe('P-135 Luffy', () => {
  it('[On Play]: rests an opposing Character with cost 5 or less (5 yes, 6 no); only opposing', () => {
    const g = pos({ hand: [L], characters: [VN.c1] }, { characters: [VN.c5, VN.c6, VN.c2] });
    playFromHand(g, L);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c2, VN.c5].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', VN.c2)).rested).toBe(false);
    expect(g.card(at(g, 'p2', 'characters', VN.c6)).rested).toBe(false);
    expect(g.card(at(g, 'p1', 'characters', VN.c1)).rested).toBe(false);
  });

  it('"up to 1": may rest nothing', () => {
    const g = pos({ hand: [L] }, { characters: [VN.c5] });
    playFromHand(g, L);
    chooseNone(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).rested).toBe(false);
  });

  it('no Character with cost 5 or less: nothing is asked', () => {
    const g = pos({ hand: [L] }, { characters: [VN.c6, VN.c7] });
    playFromHand(g, L);
    expect(atMain(g)).toBe(true);
  });

  it('a rested Character is not turned back; only one Character is rested', () => {
    const g = pos({ hand: [L] }, { characters: [{ card: VN.c4, rested: true }, VN.c3] });
    playFromHand(g, L);
    // Both qualify as cost 5 or less; resting an already-rested one is pointless but not illegal.
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c4)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).rested).toBe(true);
  });

  it('uses the current cost: a cost 6 Character at -4 cost can be rested', () => {
    const g = pos({ hand: [SHRINK.cost4, L] }, { characters: [VN.c6] });
    playFromHand(g, SHRINK.cost4);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c6)]);
    playFromHand(g, L);
    expect(offered(g)).toEqual([VN.c6]);
  });

  it('[Blocker]: blocks a 3000 attacker and survives (5000 power)', () => {
    const g = pos({ characters: [L] }, { characters: [VN.c1] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', L)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', L));
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(chars(g, 'p1')).toEqual([L]);
  });
});
