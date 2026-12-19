/**
 * OP01-073 Donquixote Doflamingo (Blue Character, cost 3, 4000, Counter +1000, {Donquixote Pirates}/{The Seven Warlords of the Sea}).
 * Card text: "[Blocker] [On Play] Look at 5 cards from the top of your deck and place them at the top or
 * bottom of the deck in any order."
 * Q&A: all 5 go to the top or all to the bottom (no 1 and 4 split). With 4 or fewer cards in the deck
 * you look at all of them.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  blockWith,
  deck,
  kind,
  optionChoices,
  playFromHand,
  pos,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-073';
const D = [VN.c1, VN.c2, VN.c3, VN.c4, VN.c5, VN.c6, VN.c7];

/** Answer every decision the effect asks of p1 with the first legal answer, noting what was asked. */
function resolve(g: ReturnType<typeof pos>, topOrBottom: 'top' | 'bottom' | null) {
  const asked: string[] = [];
  for (let i = 0; i < 20 && g.decider === 'p1' && kind(g) !== 'main'; i++) {
    const k = kind(g)!;
    asked.push(k);
    const opts = optionChoices(g);
    if (opts.length) {
      const want = opts.find((o) => o.toLowerCase().includes(topOrBottom ?? 'top')) ?? opts[0]!;
      act(g, { type: 'pick', choice: { option: want } });
    } else {
      const a = g.legal().find((x) => x.type === 'order' || x.type === 'pick' || x.type === 'done');
      if (!a) break;
      g.act(a);
    }
  }
  return asked;
}

describe('OP01-073 Donquixote Doflamingo', () => {
  it('[Blocker]: redirects an attack on the Leader to Doflamingo', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', U)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(g.life('p1')).toBe(3);
  });

  it('[On Play]: asks p1 about the top 5 cards and then returns to the Main Phase', () => {
    const g = pos({ hand: [U], deck: D });
    playFromHand(g, U);
    expect(g.decider).toBe('p1');
    expect(kind(g)).not.toBe('main');
    resolve(g, 'top');
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('putting all 5 on top keeps the 5 looked-at cards on top of the 2 unlooked ones', () => {
    const g = pos({ hand: [U], deck: D });
    playFromHand(g, U);
    resolve(g, 'top');
    const d = deck(g);
    expect(d).toHaveLength(7);
    expect(d.slice(0, 5).sort()).toEqual([VN.c1, VN.c2, VN.c3, VN.c4, VN.c5].sort());
    expect(d.slice(5)).toEqual([VN.c6, VN.c7]);
  });

  it('putting all 5 on the bottom moves the 2 unlooked cards to the top', () => {
    const g = pos({ hand: [U], deck: D });
    playFromHand(g, U);
    resolve(g, 'bottom');
    const d = deck(g);
    expect(d).toHaveLength(7);
    expect(d.slice(0, 2)).toEqual([VN.c6, VN.c7]);
    expect(d.slice(2).sort()).toEqual([VN.c1, VN.c2, VN.c3, VN.c4, VN.c5].sort());
  });

  it('"in any order": the order picked is the order on top of the deck (first pick = top card)', () => {
    const g = pos({ hand: [U], deck: D });
    const id = (c: string) => at(g, 'p1', 'deck', c);
    const want = [VN.c5, VN.c3, VN.c1, VN.c4, VN.c2];
    const ids = want.map(id);
    playFromHand(g, U);
    act(g, { type: 'pick', choice: { option: 'top' } });
    for (const i of ids) {
      if (kind(g) === 'order') act(g, { type: 'order', first: i });
    }
    expect(deck(g).slice(0, 5)).toEqual(want);
    expect(deck(g).slice(5)).toEqual([VN.c6, VN.c7]);
  });

  it('"in any order": the order also applies when placing the 5 cards at the bottom', () => {
    const g = pos({ hand: [U], deck: D });
    const want = [VN.c2, VN.c4, VN.c1, VN.c5, VN.c3];
    const ids = want.map((c) => at(g, 'p1', 'deck', c));
    playFromHand(g, U);
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    for (const i of ids) {
      if (kind(g) === 'order') act(g, { type: 'order', first: i });
    }
    expect(deck(g)).toEqual([VN.c6, VN.c7, ...want]);
  });

  it('Q&A: there is no way to place 1 card on top and 4 on the bottom (all 5 go to one end)', () => {
    const g = pos({ hand: [U], deck: D });
    playFromHand(g, U);
    resolve(g, 'bottom');
    const d = deck(g);
    // If the 5 were split, one of the looked-at cards would sit above c6/c7.
    expect([VN.c1, VN.c2, VN.c3, VN.c4, VN.c5]).not.toContain(d[0]);
  });

  it('only the top 5 are looked at: the deck keeps its size and the unlooked cards are not reordered', () => {
    const g = pos({ hand: [U], deck: D });
    playFromHand(g, U);
    resolve(g, 'top');
    expect(deck(g).slice(5)).toEqual([VN.c6, VN.c7]);
    expect(deck(g)).toHaveLength(D.length);
  });

  it('Q&A: with 4 cards in the deck all 4 are looked at and placed together', () => {
    const g = pos({ hand: [U], deck: [VN.c1, VN.c2, VN.c3, VN.c4] });
    playFromHand(g, U);
    resolve(g, 'bottom');
    expect(deck(g).sort()).toEqual([VN.c1, VN.c2, VN.c3, VN.c4].sort());
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('with an empty deck nothing is looked at and the game goes on', () => {
    const g = pos({ hand: [U], deck: [] });
    playFromHand(g, U);
    resolve(g, 'top');
    expect(deck(g)).toEqual([]);
  });

  it('the opponent’s deck is not touched', () => {
    const g = pos({ hand: [U], deck: D }, { deck: D });
    playFromHand(g, U);
    resolve(g, 'bottom');
    expect(deck(g, 'p2')).toEqual(D);
  });
});
