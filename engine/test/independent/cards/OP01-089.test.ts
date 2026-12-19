/**
 * OP01-089 Crescent Cutlass (Blue Event, cost 3, {Baroque Works}/{The Seven Warlords of the Sea}).
 * Card text: "[Counter] If your Leader has the "The Seven Warlords of the Sea" type, return up to 1
 * Character with a cost of 5 or less to the owner's hand."
 * Q&A: it may return my own Character; if the attacker or the attacked Character leaves the field the
 * battle ends without the Damage Step.
 */
import { describe, expect, it } from 'vitest';
import { isLegal } from '../helpers.ts';
import {
  act,
  at,
  C4,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  L4,
  offered,
  pos,
  restedDon,
  toCounterStep,
  trash,
  useCounter,
  VN,
} from './helpers-op01-ind-g4.ts';

const E = C4.cutlass;

function step(leader: string = L4.croc, p1chars: string[] = [], p2chars: string[] = []) {
  const g = pos(
    { leader, hand: [E], characters: p1chars },
    { characters: [VN.c4, ...p2chars] },
    'p2',
  );
  toCounterStep(g, VN.c4);
  return g;
}
const use = (g: ReturnType<typeof step>) => useCounter(g, at(g, 'p1', 'hand', E), g.leader('p1'));
const close = (g: ReturnType<typeof step>) => {
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  for (let i = 0; i < 4 && kind(g) === 'trigger'; i++) act(g, { type: 'trigger', activate: false });
};

describe('OP01-089 Crescent Cutlass', () => {
  it('returns the (rested) attacker of cost 4 to its owner’s hand: the battle ends with no damage', () => {
    const g = step();
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    close(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(hand(g, 'p2')).toEqual([VN.c4]);
    expect(g.life('p1')).toBe(3);
  });

  it('without the Counter the same attacker deals damage (control)', () => {
    const g = step();
    close(g);
    expect(g.life('p1')).toBe(2);
  });

  it('offers Characters of cost 5 or less on both sides, never cost 6 or more', () => {
    const g = step(L4.croc, [VN.c5, VN.c6], [VN.c6, VN.c3]);
    use(g);
    expect(offered(g)).toEqual([VN.c3, VN.c4, VN.c5].sort());
  });

  it('(Q&A) may return my own Character', () => {
    const g = step(L4.croc, [VN.c3]);
    use(g);
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(hand(g, 'p1')).toEqual([VN.c3]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('rested Characters count as well as active ones (the attacker is rested)', () => {
    const g = step(L4.croc, [{ card: VN.c2, rested: true } as never]);
    use(g);
    expect(offered(g)).toContain(VN.c4);
    expect(offered(g)).toContain(VN.c2);
  });

  it('"up to 1": returns nothing if I choose none; the attack then lands', () => {
    const g = step();
    use(g);
    chooseNone(g);
    close(g);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
    expect(g.life('p1')).toBe(2);
  });

  it('"up to 1": with two candidates only one is returned', () => {
    const g = step(L4.croc, [], [VN.c3]);
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
    expect(hand(g, 'p2')).toEqual([VN.c3]);
  });

  it('without a {The Seven Warlords of the Sea} Leader the Event can be used but returns nothing', () => {
    const g = step(L4.luffy);
    use(g);
    expect(kind(g)).not.toBe('choose');
    close(g);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
    expect(trash(g, 'p1')).toEqual([E]);
    expect(g.life('p1')).toBe(2);
  });

  it('costs 3 DON!! and the Event goes to the trash', () => {
    const g = step();
    use(g);
    expect(restedDon(g, 'p1')).toBe(3);
    expect(trash(g, 'p1')).toEqual([E]);
  });

  it('cannot be played from the hand in my own Main Phase', () => {
    const g = pos({ leader: L4.croc, hand: [E] }, { characters: [VN.c2] });
    expect(isLegal(g, { type: 'playCard', card: at(g, 'p1', 'hand', E) })).toBe(false);
  });
});
