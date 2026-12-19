/** OP05-091 Rebecca: [Blocker]; [On Play] add a black Character cost 3 to 7 other than [Rebecca] from the trash; then play a black Character cost 3 or less from the hand rested. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP05-091';
const B1 = 'OP02-097';
const B2 = 'OP03-084';
const B3 = 'OP03-087';
const B4 = 'OP03-082';
const B5 = 'OP03-085';
const B7 = 'OP18-090';

const start = (p1: object = {}) =>
  mk({ hand: [ID], costArea: { active: 5, rested: 0 }, ...p1 }, { characters: [V.c1] });

describe('OP05-091 Rebecca', () => {
  it('adds a black Character cost 3 to 7 from the trash, then plays a black Character cost 3 or less from the hand rested', () => {
    const g = start({ trash: [B5], hand: [ID, B2] });
    play(g, ID);
    pick(g, [g.find('p1', 'trash', B5)]);
    expect(hand(g, 'p1')).toContain(B5);
    pick(g, [g.find('p1', 'hand', B2)]);
    const c = g.card(g.find('p1', 'characters', B2));
    expect(c.rested).toBe(true);
    expectDecision(g, 'main', 'p1');
  });

  it('the card just added may be the one played (Q&A OP05 Q34)', () => {
    const g = start({ trash: [B3] });
    play(g, ID);
    pick(g, [g.find('p1', 'trash', B3)]);
    pick(g, [g.find('p1', 'hand', B3)]);
    expect(g.card(g.find('p1', 'characters', B3)).rested).toBe(true);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('trash candidates: black Characters cost 3 to 7, not [Rebecca], not cost 2 or a non-black one', () => {
    const g = start({ trash: [B2, B3, B7, ID, V.c4] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'trash', B3))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', B7))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', B2))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', V.c4))).toBe(false);
  });

  it('hand candidates: black Characters cost 3 or less only', () => {
    const g = start({ hand: [ID, B1, B4, V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', B1))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', B4))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
  });

  it('"up to 1" in both halves: may add and play nothing', () => {
    const g = start({ trash: [B3], hand: [ID, B1] });
    play(g, ID);
    none(g);
    none(g);
    expect(hand(g, 'p1').sort()).toEqual([B1]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([B3]);
  });
});
