/** OP14-020 Dracule Mihawk (Leader). */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, hand, option, pick, setMost, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-st1011g1.ts';

const ID = 'OP14-020';
const AB = 'activate';
const SLASH_LEADER = 'OP01-002'; // Trafalgar Law, <Slash>
const CG_BLUE = 'OP12-055'; // {Cross Guild} Blue, cost 5, vanilla
const P081 = 'P-081';
const base = (p1: Parameters<typeof mk>[0] = {}, p2: Parameters<typeof mk>[1] = {}) =>
  mk({ leader: ID, costArea: { active: 2, rested: 5 }, ...p1 }, p2);

describe('OP14-020 Dracule Mihawk', () => {
  it('gains +1000 power while your opponent\'s Leader has the <Slash> attribute', () => {
    const g = base({}, { leader: SLASH_LEADER });
    expect(g.power(g.leader('p1'))).toBe(6000);
    const h = base();
    expect(h.power(h.leader('p1'))).toBe(5000); // ST03-001 is <Special>
  });

  it('[Activate: Main] rest 1 of your cards: with a Character of cost 5 or more, sets up to 3 DON!! as active, then you cannot play Characters', () => {
    const g = base({ hand: [V.c1] }, { characters: [V.c5] });
    activate(g, g.leader('p1'), AB);
    // The cost: any of your Leader, Characters, Stage, active DON!!.
    pick(g, [g.leader('p1')]);
    setMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 2 });
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.isLegal({ type: 'playCard', card: g.find('p1', 'hand', V.c1), player: 'p1' })).toBe(
      false,
    );
    expectDecision(g, 'main', 'p1');
  });

  it('QA-OP14 Q9: the cost can rest an active Leader, Character, Stage or DON!! card (not a rested one)', () => {
    const g = base({ characters: [V.c1, { card: V.c2, rested: true }], stage: 'OP12-080' });
    activate(g, g.leader('p1'), AB);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.find('p1', 'stage', 'OP12-080'))).toBe(true);
    const don = g
      .legal()
      .filter((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
    expect(don.length).toBeGreaterThan(0);
  });

  it("the Character of cost 5 or more may be either player's (own Character)", () => {
    const g = base({ characters: [V.c5] });
    activate(g, g.leader('p1'), AB);
    pick(g, [g.leader('p1')]);
    option(g, '3');
    expect(don(g, 'p1').active).toBe(5);
  });

  it('QA-OP14 Q60: with no Character of cost 5 or more nothing is set and no restriction applies; the use is spent', () => {
    const g = base({ hand: [V.c1], characters: [V.c4] }, { characters: [V.c4] });
    activate(g, g.leader('p1'), AB);
    pick(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 5 });
    expect(g.isLegal({ type: 'playCard', card: g.find('p1', 'hand', V.c1), player: 'p1' })).toBe(
      true,
    );
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('QA-OP14 Q8: other effects cannot play Characters either', () => {
    // P-081 returns itself; with 3 other blue {Cross Guild} Characters it would play a cost-5 {Cross Guild}.
    const chars = [P081, CG_BLUE, 'OP09-055', 'OP12-049'];
    const control = base({ characters: chars, hand: [CG_BLUE] });
    activate(control, control.find('p1', 'characters', P081), 'activate');
    pick(control, [control.find('p1', 'hand', CG_BLUE)]);
    expect(control.zone('p1', 'characters').filter((c) => c.card === CG_BLUE)).toHaveLength(2);

    const g = base({ characters: chars, hand: [CG_BLUE] });
    activate(g, g.leader('p1'), AB);
    pick(g, [g.leader('p1')]);
    setMost(g);
    activate(g, g.find('p1', 'characters', P081), 'activate');
    // The restriction stops the play: nothing to pick, the card stays in hand.
    while (g.legal().some((a) => a.type === 'done')) g.act({ type: 'done' });
    expect(g.zone('p1', 'characters').filter((c) => c.card === CG_BLUE)).toHaveLength(1);
    expect(hand(g, 'p1').filter((c) => c === CG_BLUE)).toHaveLength(1);
    expect(hand(g, 'p1')).toContain(P081);
  });
});
