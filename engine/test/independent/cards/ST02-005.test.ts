/**
 * ST02-005 Killer (Green Character, cost 3, 3000, Counter +1000, {Kid Pirates}/{Supernovas}).
 * "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less."
 * "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  choices,
  choose,
  chooseNone,
  decision,
  don,
  kind,
  playFromHand,
  pos,
  theyHitLeader,
  VN,
} from './helpers-st0109-ind-g1.ts';

const K = 'ST02-005';
const rested = (card: string) => ({ card, rested: true });

describe('ST02-005 Killer', () => {
  it('[On Play]: K.O.s a rested Character with cost 3 (boundary)', () => {
    const g = pos({ hand: [K] }, { characters: [rested(VN.c3)] });
    playFromHand(g, K);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VN.c3]);
  });

  it('does not offer an active Character, a rested cost 4 Character, or my own rested Character', () => {
    const g = pos(
      { hand: [K], characters: [rested(VN.c1)] },
      { characters: [VN.c1, rested(VN.c4), rested(VN.c2)] },
    );
    playFromHand(g, K);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c2)]);
  });

  it("with no rested opposing Character of cost 3 or less nothing is asked and nothing is K.O.'d", () => {
    const g = pos({ hand: [K] }, { characters: [VN.c1, rested(VN.c4)] });
    playFromHand(g, K);
    expect(kind(g)).not.toBe('choose');
    expect(atMain(g, 'p1')).toBe(true);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(chars(g, 'p1')).toEqual([K]);
  });

  it('"up to 1": only one of several rested Characters is K.O.\'d', () => {
    const g = pos({ hand: [K] }, { characters: [rested(VN.c1), rested(VN.c2), rested(VN.c3)] });
    playFromHand(g, K);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c1, VN.c3].sort());
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = pos({ hand: [K] }, { characters: [rested(VN.c1)] });
    playFromHand(g, K);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(chars(g, 'p1')).toEqual([K]);
  });

  it('costs 3 DON!! to play', () => {
    const g = pos({ hand: [K] }, {});
    playFromHand(g, K);
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
  });

  it("the opponent's Leader (rested or not) is not a target", () => {
    const g = pos({ hand: [K] }, { leader: { card: 'ST01-001', rested: true } as never });
    playFromHand(g, K);
    expect(kind(g)).not.toBe('choose');
    expect(g.zone('p2', 'leader')).toHaveLength(1);
  });

  it('[Trigger]: playing it from Life puts Killer on the field and then its [On Play] applies', () => {
    const g = pos({ life: [K, VN.mohji] }, { characters: [VN.c4, rested(VN.c2)] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(decision(g)?.kind).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([K]);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c2)]);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });
});
