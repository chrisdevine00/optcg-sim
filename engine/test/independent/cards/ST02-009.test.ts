/**
 * ST02-009 Trafalgar Law (Green Character, cost 5, 6000, Counter +1000, {Heart Pirates}/{Supernovas}).
 * "[On Play] Set up to 1 of your {Supernovas} or {Heart Pirates} type rested Characters with a cost
 * of 5 or less as active."
 * Official Q&A: cannot set the Leader; a Character set active this way can attack again.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attackers,
  choices,
  choose,
  chooseNone,
  endBattle,
  hitLeader,
  kind,
  playFromHand,
  pos,
  SC,
  SH,
  VN,
} from './helpers-st0109-ind-g1.ts';

const LAW = 'ST02-009';
const rested = (card: string) => ({ card, rested: true });
const ZORO = 'ST01-013'; // {Straw Hat Crew}/{Supernovas}, cost 3, 5000

describe('ST02-009 Trafalgar Law', () => {
  it('sets a rested {Supernovas} Character active', () => {
    const g = pos({ hand: [LAW], characters: [rested(ZORO)] }, {});
    playFromHand(g, LAW);
    choose(g, [at(g, 'p1', 'characters', ZORO)]);
    expect(g.card(at(g, 'p1', 'characters', ZORO)).rested).toBe(false);
  });

  it('sets a rested {Heart Pirates} Character active (cost 4)', () => {
    const g = pos({ hand: [LAW], characters: [rested(SC.jeanBart)] }, {});
    playFromHand(g, LAW);
    choose(g, [at(g, 'p1', 'characters', SC.jeanBart)]);
    expect(g.card(at(g, 'p1', 'characters', SC.jeanBart)).rested).toBe(false);
  });

  it('cost 5 is allowed (boundary): a rested Urouge ({Supernovas}, cost 5)', () => {
    const g = pos({ hand: [LAW], characters: [rested(SC.supernova5)] }, {});
    playFromHand(g, LAW);
    expect(choices(g)).toEqual([at(g, 'p1', 'characters', SC.supernova5)]);
  });

  it('cost 6 is not allowed: a rested {Supernovas} of cost 6 is not offered', () => {
    const g = pos({ hand: [LAW], characters: [rested(SC.supernova6)] }, {});
    playFromHand(g, LAW);
    expect(kind(g)).not.toBe('choose');
    expect(g.card(at(g, 'p1', 'characters', SC.supernova6)).rested).toBe(true);
  });

  it('a rested Character of neither type is not offered; only the typed one is', () => {
    const g = pos({ hand: [LAW], characters: [rested(VN.c3), rested(ZORO)] }, {});
    playFromHand(g, LAW);
    expect(choices(g)).toEqual([at(g, 'p1', 'characters', ZORO)]);
  });

  it('an active Character is not a candidate (only rested ones)', () => {
    const g = pos({ hand: [LAW], characters: [ZORO] }, {});
    playFromHand(g, LAW);
    expect(kind(g)).not.toBe('choose');
  });

  it('Q&A: my rested Leader cannot be set active by this effect', () => {
    const g = pos({ hand: [LAW], leader: { card: 'ST01-001', rested: true } as never }, {});
    playFromHand(g, LAW);
    expect(kind(g)).not.toBe('choose');
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it("the opponent's rested Supernovas Character is not offered", () => {
    const g = pos({ hand: [LAW] }, { characters: [rested(ZORO)] });
    playFromHand(g, LAW);
    expect(kind(g)).not.toBe('choose');
    expect(g.card(at(g, 'p2', 'characters', ZORO)).rested).toBe(true);
  });

  it('"up to 1": only one of two rested Characters is set active, and none is also allowed', () => {
    const g = pos({ hand: [LAW], characters: [rested(ZORO), rested(SC.jeanBart)] }, {});
    playFromHand(g, LAW);
    choose(g, [at(g, 'p1', 'characters', ZORO)]);
    expect(g.card(at(g, 'p1', 'characters', SC.jeanBart)).rested).toBe(true);

    const h = pos({ hand: [LAW], characters: [rested(ZORO)] }, {});
    playFromHand(h, LAW);
    chooseNone(h);
    expect(h.card(at(h, 'p1', 'characters', ZORO)).rested).toBe(true);
  });

  it('Q&A: a Character that already attacked can attack again after Law sets it active', () => {
    const g = pos({ hand: [LAW], characters: [ZORO, SH.robin] }, {});
    const zoro = at(g, 'p1', 'characters', ZORO);
    hitLeader(g, zoro);
    endBattle(g);
    expect(attackers(g)).not.toContain(zoro);
    playFromHand(g, LAW);
    choose(g, [zoro]);
    expect(attackers(g)).toContain(zoro);
    act(g, { type: 'attack', attacker: zoro, target: g.leader('p2') });
  });
});
