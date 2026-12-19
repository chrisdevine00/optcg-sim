/** OP05-046 Dalmatian. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { cardsOf } from './helpers-a09g1.ts';
import {
  at,
  BLUE,
  cardsIn,
  hand,
  mk,
  OPP,
  pick,
  plantOpponentEffect,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-046';

describe('OP05-046 Dalmatian', () => {
  const koIt = (g: ReturnType<typeof mk>, by: 'p1' | 'p2' = 'p2') => {
    g.state = applyOp(g.state, { op: 'ko', card: at(g, 'p1', 'characters', ID), by }).state;
  };

  it('[On K.O.]: draws 1 card, then places 1 card from your hand at the bottom of your deck', () => {
    const g = mk({ characters: [ID], hand: [V.c7], deck: [V.c1, V.c2, V.c3] });
    koIt(g);
    // The hand is the old card and the drawn V.c1: choose which goes to the bottom.
    pick(g, [g.find('p1', 'hand', V.c7)]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    const deck = cardsOf(g, 'p1', 'deck');
    expect(deck).toEqual([V.c2, V.c3, V.c7]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('the drawn card may be the one placed', () => {
    const g = mk({ characters: [ID], hand: [BLUE], deck: [V.c1, V.c2] });
    koIt(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(cardsOf(g, 'p1', 'deck')).toEqual([V.c2, V.c1]);
  });

  it('the card is placed exactly 1 (not optional): there is no way to place none', () => {
    const g = mk({ characters: [ID], hand: [BLUE], deck: [V.c1, V.c2] });
    koIt(g);
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
  });

  it('fires for a K.O. by an effect of either player', () => {
    const g = mk({ characters: [ID], deck: [V.c1, V.c2] });
    koIt(g, 'p1');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('must not fire when it leaves the field without being K.O.ed (returned to the hand)', () => {
    const g = mk({ characters: [ID], hand: [V.c7], deck: [V.c1, V.c2] }, {}, OPP);
    plantOpponentEffect(g, {
      move: {
        what: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
        to: { zone: 'hand' },
      },
    });
    pick(g, [at(g, 'p1', 'characters', ID)]);
    expect(hand(g, 'p1').sort()).toEqual([ID, V.c7].sort());
    expect(cardsOf(g, 'p1', 'deck')).toEqual([V.c1, V.c2]);
  });
});
