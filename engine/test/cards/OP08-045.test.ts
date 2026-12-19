/** OP08-045 Thatch. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, hand, trash, V } from './helpers.ts';
import { RED, mk } from './helpers-op08g2.ts';
import { koBy } from './helpers-w3s.ts';
import { koedInBattle, plant } from './helpers-op15g2.ts';
import { plantOpponentEffect } from './helpers-rgl-penel.ts';

const ID = 'OP08-045';
const onField = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').some((c) => c.card === ID);

describe('OP08-045 Thatch', () => {
  const lone = () =>
    mk(
      RED,
      { characters: [ID], deck: [V.c2, BLUE, BLUE] },
      { characters: [V.c3] },
      { turn: 4, activePlayer: 'p2' },
    );

  it('an opposing K.O. effect: trashed instead, and you draw 1 (no prompt: it is not optional)', () => {
    const g = lone();
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } });
    expect(dec(g)?.kind).toBe('main');
    expect(onField(g)).toBe(false);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it("an opposing effect that returns him to the hand is replaced too (a removal by the opponent's effect)", () => {
    const g = lone();
    plantOpponentEffect(g, {
      move: {
        what: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
        to: { zone: 'hand' },
      },
    });
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it("K.O.'d in battle: trashed instead, draw 1", () => {
    const g = koedInBattle(ID, { leader: RED, deck: [V.c2, BLUE, BLUE] });
    expect(g.zone('p1', 'characters').some((c) => c.card === ID)).toBe(false);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('your own K.O. effect is a K.O. too: trashed instead, draw 1', () => {
    const g = mk(RED, { characters: [ID], deck: [V.c2, BLUE] });
    koBy(g, 'p1', ID, 'p1');
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('your own return-to-hand is not covered: he goes to the hand and nothing is drawn', () => {
    const g = mk(RED, { characters: [ID], deck: [V.c2, BLUE] });
    plant(g, 'p1', {
      move: {
        what: { from: 'characters', owner: 'you', pick: { exactly: 1 } },
        to: { zone: 'hand' },
      },
    });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([]);
  });
});
