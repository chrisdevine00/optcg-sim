/** EB01-057 Shirahoshi. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, V } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { cardsIn, finishBattle, mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-057';
const board = {
  leader: RED_LEADER,
  characters: [ID],
  life: [V.c1, V.c2],
  deck: [V.c3, V.c4, V.c5],
};

describe('EB01-057 Shirahoshi', () => {
  it('has [Blocker]', () => {
    const g = mk(board);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("K.O.'d by the opponent's effect: adds the deck top to the top of Life, face-down", () => {
    const g = mk(board);
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    expect(g.life('p1')).toBe(3);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c3);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('"up to 1": may be declined', () => {
    const g = mk(board);
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(g.life('p1')).toBe(2);
    expectDecision(g, 'main', 'p1');
  });

  it("not when K.O.'d by your own effect", () => {
    const g = mk(board);
    koBy(g, 'p1', ID, 'p1');
    expect(g.life('p1')).toBe(2);
    expectDecision(g, 'main', 'p1');
  });

  it("not when K.O.'d in battle (R11)", () => {
    const g = mk(
      { ...board, characters: [{ card: ID, rested: true }] },
      { characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c4),
      target: g.find('p1', 'characters', ID),
    });
    finishBattle(g);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
    expect(g.life('p1')).toBe(2);
  });
});
