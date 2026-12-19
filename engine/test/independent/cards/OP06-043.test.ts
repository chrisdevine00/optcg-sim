/**
 * OP06-043 Aramaki (Blue Character, cost 8, 8000, [Blocker], {Navy}, Special).
 * Text: "[Blocker] ... [Activate: Main] [Once Per Turn] You may trash 1 card from your hand and place 1
 * Character with a cost of 2 or less at the bottom of the owner's deck: This Character gains +3000 power
 * during this turn."
 * Official Q&A: Q19 it cannot be activated if neither field has a Character with a cost of 2 or less.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  blockers,
  C,
  drive,
  endTurn,
  mine,
  n,
  offeredIds,
  power,
  theirs,
  zone,
  attack,
} from './helpers-op06-ind-g5.ts';

const ARA = 'OP06-043';

const D1 = ['OP01-010', 'OP01-012', 'OP01-023', 'OP01-018', 'OP02-006']; // our deck, top first
const D2 = ['OP02-007', 'OP02-020', 'EB02-004', 'OP01-023', 'OP01-018']; // their deck, top first

function go(g: ReturnType<typeof mine>, s: Parameters<typeof drive>[2] = {}) {
  const ara = g.find('p1', 'characters', ARA);
  act(g, { type: 'activate', card: ara, ability: abilities(g, ara)[0]! });
  drive(g, 'p1', s);
}

describe('OP06-043 Aramaki: trash a card and put a cheap Character on the bottom of its owner deck for +3000', () => {
  it('puts our own cost-2 Character at the bottom of our deck, trashes the chosen card, +3000 power', () => {
    const g = mine({ characters: [ARA, C.c2], hand: [C.c4, C.c5], deck: D1 }, {});
    go(g, { cost: [g.find('p1', 'hand', C.c4), g.find('p1', 'characters', C.c2)] });
    expect(zone(g, 'p1', 'characters')).toEqual([ARA]);
    expect(zone(g, 'p1', 'deck')).toEqual([...D1, C.c2]);
    expect(zone(g, 'p1', 'trash')).toEqual([C.c4]);
    expect(zone(g, 'p1', 'hand')).toEqual([C.c5]);
    expect(power(g, 'p1', ARA)).toBe(11000);
  });

  it("an opponent's cost-1 Character goes to the bottom of THEIR deck", () => {
    const g = mine({ characters: [ARA], hand: [C.c4], deck: D1 }, { characters: [C.c1], deck: D2 });
    go(g, { cost: [g.find('p1', 'hand', C.c4), g.find('p2', 'characters', C.c1)] });
    expect(zone(g, 'p2', 'characters')).toEqual([]);
    expect(zone(g, 'p2', 'deck')).toEqual([...D2, C.c1]);
    expect(zone(g, 'p1', 'deck')).toEqual(D1);
    expect(power(g, 'p1', ARA)).toBe(11000);
  });

  it('the Character pick offers cost <= 2 only (own cost 3 and opposing cost 4 are not offered)', () => {
    const g = mine(
      { characters: [ARA, C.c2, C.c3], hand: [C.c4, C.c5] },
      { characters: [C.c1, C.c4] },
    );
    const ara = g.find('p1', 'characters', ARA);
    act(g, { type: 'activate', card: ara, ability: abilities(g, ara)[0]! });
    const seen: unknown[] = [];
    for (let i = 0; i < 6 && g.decider === 'p1'; i++) {
      const ids = offeredIds(g);
      seen.push(ids);
      if (ids.includes(C.c2)) break;
      const first = g.legal().find((a) => a.type === 'pick');
      if (!first) break;
      g.act(first);
    }
    const last = seen[seen.length - 1] as string[];
    expect(last.sort()).toEqual([C.c1, C.c2].sort());
  });

  it('Q19: with no Character of cost 2 or less on either field it cannot be activated', () => {
    const g = mine({ characters: [ARA, C.c3], hand: [C.c4] }, { characters: [C.c4] });
    expect(abilities(g, g.find('p1', 'characters', ARA))).toEqual([]);
  });

  it('with an empty hand it cannot be activated (the trash cost cannot be paid)', () => {
    const g = mine({ characters: [ARA, C.c2], hand: [] }, {});
    expect(abilities(g, g.find('p1', 'characters', ARA))).toEqual([]);
  });

  it('[Once Per Turn]: a second activation the same turn is not offered', () => {
    const g = mine({ characters: [ARA, C.c2, C.c1], hand: [C.c4, C.c5] }, {});
    go(g, { cost: [g.find('p1', 'hand', C.c4), g.find('p1', 'characters', C.c2)] });
    expect(abilities(g, g.find('p1', 'characters', ARA))).toEqual([]);
  });

  it('the +3000 lasts only this turn: back to 8000 on the opponent turn', () => {
    const g = mine({ characters: [ARA, C.c2], hand: [C.c4], deck: D1 }, { deck: D2 });
    go(g, { cost: [g.find('p1', 'hand', C.c4), g.find('p1', 'characters', C.c2)] });
    expect(power(g, 'p1', ARA)).toBe(11000);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(power(g, 'p1', ARA)).toBe(8000);
  });

  it('the +3000 goes to Aramaki only, not to the other Characters', () => {
    const g = mine({ characters: [ARA, C.c2, C.c3], hand: [C.c4] }, {});
    go(g, { cost: [g.find('p1', 'hand', C.c4), g.find('p1', 'characters', C.c2)] });
    expect(power(g, 'p1', C.c3)).toBe(5000);
  });

  it('[Blocker]: it can block an attack on our Leader', () => {
    const g = theirs({ characters: [ARA] }, { characters: [C.c3] });
    attack(g, g.find('p2', 'characters', C.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ARA)]);
    expect(n(g, 'p1', 'characters')).toBe(1);
  });
});
