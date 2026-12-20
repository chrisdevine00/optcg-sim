/**
 * ST06-014 Shockwave (Black Event, cost 2, {Navy}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, K.O. up to 1
 *  of your opponent's active Characters with a cost of 3 or less."
 * "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  attack,
  chars,
  choose,
  chooseNone,
  chooseIfAsked,
  kind,
  offered,
  passBlock,
  pos,
  useCounter,
  VN,
  act,
  resolveHits,
  trash,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST06-014';

/** p2 attacks p1's Leader (5000) with Thatch (cost 6, 8000); p1 holds Shockwave. p2 also has the given idle Characters. */
function counterGame(oppIdle: (string | { card: string; rested: boolean })[]) {
  const g = pos({ hand: [U] }, { characters: [VN.c6, ...oppIdle] }, 'p2');
  attack(g, at(g, 'p2', 'characters', VN.c6), g.leader('p1'));
  passBlock(g);
  return g;
}

/** Use Shockwave on p1's Leader. Returns after the target pick of the +4000 half (if asked). */
function counter(g: ReturnType<typeof counterGame>) {
  useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
  if (kind(g) === 'optional') accept(g);
  chooseIfAsked(g, [g.leader('p1')]);
}

describe('ST06-014 Shockwave', () => {
  it('[Counter] +4000 power: Leader 5000 becomes 9000 and survives an 8000 attack', () => {
    const g = counterGame([]);
    counter(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.card(g.leader('p1')).power).toBe(9000);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('then K.O.s an opponent ACTIVE Character with cost 3 or less', () => {
    const g = counterGame([VN.c3]);
    counter(g);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([VN.c6]);
    expect(trash(g, 'p2')).toEqual([VN.c3]);
  });

  it('offers only active Characters with cost 3 or less: not a rested one, not a cost-4 one', () => {
    const g = counterGame([VN.c3, { card: VN.c2, rested: true }, VN.c4]);
    counter(g);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c3]);
  });

  it('"up to 1": may K.O. nothing; the power bonus still applies', () => {
    const g = counterGame([VN.c3]);
    counter(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(g.card(g.leader('p1')).power).toBe(9000);
  });

  it('only 1 Character is K.O.d when two are eligible', () => {
    const g = counterGame([VN.c3, VN.c2]);
    counter(g);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c3, VN.c6].sort());
  });

  it('the +4000 lasts for this battle only', () => {
    const g = counterGame([]);
    counter(g);
    if (kind(g) === 'choose') chooseNone(g);
    act(g, { type: 'endCounter' });
    resolveHits(g);
    expect(g.card(g.leader('p1')).power).toBe(5000);
  });

  it('[Trigger]: when revealed from Life, K.O. up to 1 opponent Character with cost 4 or less (rested too)', () => {
    const g = pos(
      { life: [U, VN.c1, VN.c1] },
      { characters: [VN.c6, { card: VN.c4, rested: true }, VN.c5, VN.c2] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c6), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offered(g)).toEqual([VN.c2, VN.c4].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c2, VN.c5, VN.c6].sort());
  });

  it('[Trigger] declined: nothing is K.O.d and the card goes to hand', () => {
    const g = pos({ life: [U, VN.c1, VN.c1] }, { characters: [VN.c6, VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c6), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([U]);
  });

  it('the Counter half cannot be used in my own Main Phase (an Event with only [Counter] is not playable)', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    expect(g.legal().some((a) => a.type === 'playCard' && a.card === at(g, 'p1', 'hand', U))).toBe(
      false,
    );
  });
});
