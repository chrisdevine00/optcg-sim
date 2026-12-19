/** OP08-084 Jack. */
import { describe, expect, it } from 'vitest';
import { dec, hand, none, pick, trash, V } from './helpers.ts';
import { activate, canPick, offeredAb } from './helpers-w3s.ts';
import { C8, idsOf, mk } from './helpers-op08g3.ts';

const ID = 'OP08-084';
const start = (p1: object = {}) =>
  mk({ characters: [ID], hand: [V.c2], ...p1 }, { characters: [V.c3, V.c4, C8] });

describe('OP08-084 Jack', () => {
  it('this Character gains +4 cost on the field (base 7, so 11); in hand it costs 7', () => {
    const g = start({ hand: [ID] });
    expect(g.card(g.find('p1', 'hand', ID)).cost).toBe(7);
    const h = start();
    expect(h.card(h.find('p1', 'characters', ID)).cost).toBe(11);
  });

  it('[Activate: Main] rest this Character: draw 1, trash 1 from hand, then K.O. up to 1 opponent Character with cost 3 or less', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(idsOf(g, 'p2', 'characters')).toEqual([V.c4, C8]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(hand(g, 'p1')).toHaveLength(1); // the drawn card
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(dec(g)?.kind).toBe('main');
  });

  it('the trashed card may be the drawn one', () => {
    const g = start({ hand: [] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    // the only card in hand is the one just drawn
    expect(hand(g, 'p1')).toHaveLength(1);
    pick(g, [g.zone('p1', 'hand')[0]!.instance]);
    none(g);
    expect(trash(g, 'p1')).toHaveLength(1);
    expect(hand(g, 'p1')).toHaveLength(0);
  });

  it('"up to 1": may K.O. nothing (the draw and trash still happen)', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'hand', V.c2)]);
    none(g);
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
    expect(trash(g, 'p1')).toEqual([V.c2]);
  });

  it('is not offered while Jack is rested', () => {
    const g = start({ characters: [{ card: ID, rested: true }] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
