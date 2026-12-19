/** OP07-080 Kaku. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, none, pick, play, trash } from './helpers.ts';
import { canPick, CP, ids, mk, V } from './helpers-op07g3.ts';

const ID = 'OP07-080';
const start = (tr: string[] = [CP.a, CP.b, V.c1]) =>
  mk({ hand: [ID], trash: tr }, { characters: [V.c5] });
const settle = (g: ReturnType<typeof start>) => {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
};

describe('OP07-080 Kaku', () => {
  it('[On Play] place 2 {CP} cards from the trash at the bottom of the deck: gives up to 1 opponent Character -3 cost', () => {
    const g = start();
    play(g, ID);
    accept(g);
    // Exactly 2 {CP} cards: both are taken without a pick, then their order is asked.
    settle(g);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(2);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([CP.a, CP.b].sort());
  });

  it('may be declined: nothing is placed or lowered', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(trash(g, 'p1')).toHaveLength(3);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
  });

  it('with 3 {CP} cards in the trash exactly 2 are chosen (a non-{CP} card is not a candidate)', () => {
    const g = start([CP.a, CP.b, 'OP03-085', V.c1]);
    play(g, ID);
    accept(g);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'trash', CP.a), g.find('p1', 'trash', 'OP03-085')]);
    settle(g);
    expect(trash(g, 'p1').sort()).toEqual([CP.b, V.c1].sort());
  });

  it('with only 1 {CP} card in the trash the cost cannot be paid and nothing is offered', () => {
    const g = start([CP.a, V.c1]);
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": may lower nothing after the cost is paid', () => {
    const g = start();
    play(g, ID);
    accept(g);
    settle(g);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c5]);
  });

  it('the cost reduction lasts only this turn', () => {
    const g = start();
    play(g, ID);
    accept(g);
    settle(g);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
  });
});
