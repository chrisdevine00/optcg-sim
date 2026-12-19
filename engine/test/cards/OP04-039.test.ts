/** OP04-039 Rebecca (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP04-039';
const AB = 'activate';
const DR = 'OP04-087'; // {Dressrosa} Character
const start = (p1: object = {}) => mk({ leader: ID, hand: [V.c1], deck: [V.c2, DR, V.c3], ...p1 });

describe('OP04-039 Rebecca', () => {
  it('[Activate: Main] (1): looks at 2, adds up to 1 {Dressrosa} card, trashes the rest', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', DR))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c2))).toBe(false);
    pick(g, [g.find('p1', 'deck', DR)]);
    expect(hand(g, 'p1').sort()).toEqual([DR, V.c1].sort());
    expect(trash(g, 'p1')).toEqual([V.c2]);
  });

  it('"up to 1": may take nothing and both cards are trashed', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(trash(g, 'p1').sort()).toEqual([DR, V.c2].sort());
  });

  it('with 6 cards in hand it works; with 7 it does nothing (DON!! still rested)', () => {
    const six = start({ hand: Array(6).fill(V.c1) });
    activate(six, six.leader('p1'), AB);
    expectDecision(six, 'choose', 'p1');
    const seven = start({ hand: Array(7).fill(V.c1) });
    activate(seven, seven.leader('p1'), AB);
    expect(dec(seven)?.kind).toBe('main');
    expect(hand(seven, 'p1')).toHaveLength(7);
    expect(trash(seven, 'p1')).toEqual([]);
  });

  it('once per turn', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    none(g);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('R1: this Leader cannot attack', () => {
    const g = start();
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === g.leader('p1'))).toBe(false);
  });
});
