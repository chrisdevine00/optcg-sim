/** OP08-081 Guernica. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, expectDecision, none, pick } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';
import { attack, finishBattle } from './helpers-op14g1.ts';
import { finishOrder } from './helpers-luffyace.ts';
import { CP2, CP3, CP4, idsOf, mk, V } from './helpers-op08g3.ts';

const ID = 'OP08-081';
const SHEEPSHEAD = 'OP08-083'; // [DON!! x1] [Your Turn] gives all opponent Characters −1 cost
const start = (trashCards: string[] = [CP2, CP3, CP4, V.c1]) =>
  mk(
    {
      characters: [ID, { card: SHEEPSHEAD, don: 1 }],
      trash: trashCards,
      costArea: { active: 8, rested: 0 },
    },
    { characters: [V.c1, V.c2] }, // costs 0 and 1 under Sheepshead
  );
const pay = (g: ReturnType<typeof start>) => {
  attack(g, g.find('p1', 'characters', ID));
  accept(g); // exactly 3 {CP} cards in the trash: they are the cost, nothing to choose
  finishOrder(g);
};

describe('OP08-081 Guernica', () => {
  it('[When Attacking] place 3 {CP} cards from your trash at the bottom of your deck: K.O. up to 1 opponent Character with cost 0', () => {
    const g = start();
    pay(g);
    finishOrder(g);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(idsOf(g, 'p2', 'characters')).toEqual([V.c2]);
    expect(idsOf(g, 'p1', 'trash')).toEqual([V.c1]);
    expect(idsOf(g, 'p1', 'deck').slice(-3).sort()).toEqual([CP2, CP3, CP4].sort());
    finishBattle(g);
  });

  it('a card without "CP" in its type cannot pay the cost: with 4 {CP} cards and a vanilla you choose which 3', () => {
    const g = start([CP2, CP3, CP4, 'OP03-085', V.c1]);
    attack(g, g.find('p1', 'characters', ID));
    accept(g);
    const vanilla = g.find('p1', 'trash', V.c1);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === vanilla)).toBe(false);
    pick(g, [g.find('p1', 'trash', CP2), g.find('p1', 'trash', CP3), g.find('p1', 'trash', CP4)]);
    finishOrder(g);
    expect(idsOf(g, 'p1', 'trash').sort()).toEqual(['OP03-085', V.c1].sort());
    expect(idsOf(g, 'p1', 'deck').slice(-3).sort()).toEqual([CP2, CP3, CP4].sort());
  });

  it('with only 2 {CP} cards in the trash the cost cannot be paid', () => {
    const g = start([CP2, CP3, V.c1]);
    attack(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).not.toBe('optional');
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(2);
    finishBattle(g);
  });

  it('"You may": declining places nothing and K.O.s nothing', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    expectDecision(g, 'optional', 'p1');
    decline(g);
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(2);
    expect(idsOf(g, 'p1', 'trash')).toHaveLength(4);
  });

  it('"up to 1": may K.O. nothing (the cards are still placed)', () => {
    const g = start();
    pay(g);
    finishOrder(g);
    none(g);
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(2);
    expect(idsOf(g, 'p1', 'trash')).toEqual([V.c1]);
  });
});
