/** OP05-094 Haute Couture Patch★Work: [Main] -3 cost to 1 opposing Character this turn; then up to 1 opposing cost-0 Character does not become active in the next Refresh Phase. [Trigger] draw 2, trash 1. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { damageWith } from './helpers-kalgara.ts';

const ID = 'OP05-094';
const rested = (card: string) => ({ card, rested: true });
const start = (opp: (string | { card: string; rested: boolean })[]) =>
  mk({ hand: [ID], costArea: { active: 3, rested: 0 } }, { characters: opp as string[] });

describe('OP05-094 Haute Couture Patch★Work', () => {
  it('-3 cost this turn, then the Character now at cost 0 stays rested through the next Refresh Phase', () => {
    const g = start([rested(V.c3), rested(V.c1)]);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(0);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });

  it('it holds for the next Refresh Phase only', () => {
    const g = start([rested(V.c3)]);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('only cost-0 Characters are candidates for the Refresh lock (read after the -3)', () => {
    const g = start([V.c1, V.c4]);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expectDecision(g, 'main', 'p1'); // cost 1 stays 1 and cost 4 became 1: no candidate, nothing is asked
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false);
  });

  it('"up to 1": both picks may be declined', () => {
    const g = start([V.c3]);
    play(g, ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
    expectDecision(g, 'main', 'p1'); // no cost-0 Character: the second pick is not asked
    const h = start([V.c3]);
    play(h, ID);
    pick(h, [h.find('p2', 'characters', V.c3)]);
    none(h);
    expectDecision(h, 'main', 'p1');
    expect(h.card(h.find('p2', 'characters', V.c3)).cost).toBe(0);
  });

  it('[Trigger] draws 2 cards and trashes 1 card from the hand', () => {
    const g = damageWith(ID, { hand: [V.c1], deck: [V.c2, V.c3, BLUE] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1').sort()).toEqual([V.c2, V.c3].sort());
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(V.c1);
  });
});
