/**
 * OP06-100 Inuarashi (Yellow Character, cost 4, 5000, Counter +1000, {Land of Wano}/{Minks}/{The Akazaya Nine}).
 * Text: "[DON!! x2][When Attacking] You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with
 * a cost equal to or less than the number of your opponent's Life cards.
 * [Trigger] If your opponent has 3 or less Life cards, play this card."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence } from '../helpers.ts';
import {
  C,
  mine,
  theirs,
  zone,
  n,
  drive,
  hitAndTrigger,
  kind,
  offeredIds,
  accept,
  choices,
  decision,
} from './helpers-op06-ind-g4.ts';

const INU = 'OP06-100';
const LIFE3 = [C.c1, C.c2, C.c3];

/** Inuarashi with 2 DON!! attacks the opposing Leader. Stops at the first effect decision. */
function swing(opts: { don?: number; hand?: string[]; life?: string[]; opp?: string[] } = {}) {
  const g = mine(
    { characters: [{ card: INU, don: opts.don ?? 2 }], hand: opts.hand ?? [C.c1, C.c2] },
    { life: opts.life ?? LIFE3, characters: opts.opp ?? [C.c1, C.c3, C.c4] },
  );
  attack(g, g.find('p1', 'characters', INU), g.leader('p2'));
  return g;
}

/** Say yes to the optional, trash the first hand card for the cost, and stop at the target choice. */
function toTarget(g: ReturnType<typeof swing>) {
  accept(g);
  act(g, { type: 'pick', choice: choices(g)[0]! });
}

describe("OP06-100 Inuarashi: trash 1 to K.O. a Character with cost <= the opponent's Life", () => {
  it('opponent at 3 Life: trash 1 card, K.O. a cost-3 Character', () => {
    const g = swing();
    drive(g, 'p1', { picks: [[g.find('p2', 'characters', C.c3)]] });
    expect(zone(g, 'p2', 'characters').sort()).toEqual([C.c1, C.c4].sort());
    expect(n(g, 'p1', 'hand')).toBe(1);
    expect(n(g, 'p1', 'trash')).toBe(1);
  });

  it('only Characters with cost <= 3 are offered (cost 4 is too much at 3 Life)', () => {
    const g = swing();
    toTarget(g);
    expect(offeredIds(g)).toEqual([C.c1, C.c3].sort());
  });

  it('the limit follows the Life count: at 2 Life a cost-3 Character is not offered', () => {
    const g = swing({ life: [C.c1, C.c2] });
    toTarget(g);
    expect(offeredIds(g)).toEqual([C.c1]);
  });

  it("declining the cost: nothing is trashed and nothing is K.O.'d", () => {
    const g = swing();
    drive(g, 'p1', { use: [false] });
    expect(n(g, 'p1', 'hand')).toBe(2);
    expect(zone(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('only 1 DON!! attached: [DON!! x2] is not met, the effect never starts', () => {
    const g = swing({ don: 1 });
    expect(kind(g)).toBe('block');
    noDefence(g);
    expect(n(g, 'p1', 'hand')).toBe(2);
    expect(zone(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('with an empty hand the cost cannot be paid: no K.O.', () => {
    const g = swing({ hand: [] });
    drive(g, 'p1');
    expect(zone(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('"up to 1": after paying, it may K.O. nobody', () => {
    const g = swing();
    drive(g, 'p1', { picks: [[]] });
    expect(zone(g, 'p2', 'characters')).toHaveLength(3);
    expect(n(g, 'p1', 'hand')).toBe(1);
  });

  it('"up to 1": at most one Character can be chosen', () => {
    const g = swing({ opp: [C.c1, C.c2, C.c3] });
    toTarget(g);
    expect(decision(g)?.max).toBe(1);
    expect(decision(g)?.min).toBe(0);
  });

  it('[Trigger]: the attacker has 3 or less Life, so it can be played from Life', () => {
    const g = theirs({ life: [INU, C.c1, C.c2, C.c3] }, { life: LIFE3 });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(zone(g, 'p1', 'characters')).toEqual([INU]);
  });

  it('[Trigger]: the attacker has 4 Life, so activating it does not play it', () => {
    const g = theirs({ life: [INU, C.c1, C.c2, C.c3] }, { life: [C.c1, C.c2, C.c3, C.c4] });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });
});
