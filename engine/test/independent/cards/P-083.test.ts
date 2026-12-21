/**
 * P-083 Shanks (Red Character, cost 6, 7000, Counter +1000, {The Four Emperors}/{Red-Haired Pirates}).
 * "[DON!! x1] [When Attacking] You may trash 1 Character card from your hand: Give up to 1 of your
 * opponent's Characters -1000 power during this turn. Then, draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  choose,
  chooseNone,
  decline,
  deck,
  hand,
  kind,
  offered,
  pos,
  trash,
  VN,
} from './helpers-prest-ind-g1.ts';

const S = 'P-083';
const EVENT = 'OP09-077'; // an Event card (not a Character)

function game(don: number, o: { hand?: string[]; p2?: string[] } = {}) {
  const g = pos(
    {
      characters: [{ card: S, don }],
      hand: o.hand ?? [VN.c1, EVENT],
      deck: [VN.c2, VN.c3, VN.c4],
      costArea: { active: 10 - don, rested: 0 },
    },
    { characters: o.p2 ?? [VN.c3, VN.c4] },
  );
  act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', S), target: g.leader('p2') });
  return g;
}

describe('P-083 Shanks', () => {
  it('with 1 DON!! given, attacking offers the "you may trash a Character card" cost', () => {
    const g = game(1);
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
  });

  it('yes: only Character cards of the hand can pay (the Event is not offered)', () => {
    const g = game(1);
    accept(g);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1]);
  });

  it('pays with the Character, gives -1000 power to an opponent Character, then draws 1', () => {
    const g = game(1);
    accept(g);
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    expect(trash(g)).toEqual([VN.c1]);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(5000);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000 - 0);
    expect(hand(g).sort()).toEqual([EVENT, VN.c2].sort());
    expect(deck(g)).toEqual([VN.c3, VN.c4]);
  });

  it('the -1000 hits the chosen Character only', () => {
    const g = game(1, { p2: [VN.c4, VN.c4] });
    accept(g);
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    choose(g, [at(g, 'p2', 'characters', VN.c4, 0)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4, 0))).toBe(5000);
    expect(g.power(at(g, 'p2', 'characters', VN.c4, 1))).toBe(6000);
  });

  it('"you may": declining trashes nothing, changes no power and draws nothing', () => {
    const g = game(1);
    decline(g);
    expect(trash(g)).toEqual([]);
    expect(hand(g)).toHaveLength(2);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
  });

  it('without a DON!! card given, no cost is offered', () => {
    const g = game(0);
    expect(kind(g)).toBe('block');
    expect(trash(g)).toEqual([]);
  });

  it('no Character card in hand: the cost cannot be paid, no draw', () => {
    const g = game(1, { hand: [EVENT] });
    // The cost cannot be paid: using the effect is not a legal choice.
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    if (kind(g) === 'optional') decline(g);
    expect(hand(g)).toEqual([EVENT]);
    expect(deck(g)).toHaveLength(3);
    expect(trash(g)).toEqual([]);
  });

  it('"up to 1": after paying, the opponent Character may be left unchosen', () => {
    const g = game(1);
    accept(g);
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    chooseNone(g);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
  });
});
