/** OP03-070 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, payDon, pick, play } from './helpers.ts';
import { canPick, cardsIn, EVENT, mk, V } from './helpers-op03g4.ts';

const ID = 'OP03-070';
const start = (hand: string[]) => mk({ hand: [ID, ...hand], costArea: { active: 7, rested: 0 } });
const run = (g: ReturnType<typeof start>) => {
  play(g, ID);
  accept(g);
  payDon(g);
};
const rush = (g: ReturnType<typeof start>) =>
  g.card(g.find('p1', 'characters', ID)).keywords.includes('Rush');

describe('OP03-070 Monkey.D.Luffy', () => {
  it('[On Play] DON!! -1, trash 1 Character card with a cost of 5 from your hand: gains [Rush]', () => {
    const g = start([V.c5, V.c1]);
    const before = don(g, 'p1').deck;
    run(g);
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expect(rush(g)).toBe(true);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([V.c5]);
    expect(don(g, 'p1').deck).toBe(before + 1);
  });

  it('QA-OP03 Q29: only a Character with a cost of exactly 5 can be trashed (4, 6 and an Event cannot)', () => {
    const g = start([V.c4, V.c5, V.c6, EVENT]);
    run(g);
    expect(canPick(g, g.find('p1', 'hand', V.c5))).toBe(true);
    for (const c of [V.c4, V.c6, EVENT]) expect(canPick(g, g.find('p1', 'hand', c))).toBe(false);
  });

  it('"You may": declining pays no DON!! and trashes nothing, so there is no [Rush]', () => {
    const g = start([V.c5]);
    const before = don(g, 'p1').deck;
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(before);
    expect(cardsIn(g, 'p1', 'hand')).toEqual([V.c5]);
    expect(rush(g)).toBe(false);
  });

  it('with no Character of cost 5 in hand the cost cannot be paid and there is no [Rush]', () => {
    const g = start([V.c4, V.c6]);
    play(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(rush(g)).toBe(false);
  });

  it('the [Rush] lasts this turn only', () => {
    const g = start([V.c5]);
    run(g);
    pick(g, [g.find('p1', 'hand', V.c5)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(rush(g)).toBe(false);
  });
});
