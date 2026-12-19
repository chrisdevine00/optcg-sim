/** OP08-079 Kaido. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { activate, canPick, offeredAb } from './helpers-w3s.ts';
import { C8, idsOf, mk } from './helpers-op08g3.ts';

const ID = 'OP08-079';
const start = (playedThisTurn = true, p2hand: string[] = [V.c1, V.c2]) =>
  mk(
    { characters: [{ card: ID, playedThisTurn }], hand: [V.c3, V.c4] },
    { characters: [V.c7, C8, V.c6], hand: p2hand },
  );
const run = (g: ReturnType<typeof start>) => {
  activate(g, g.find('p1', 'characters', ID), 'activate');
  pick(g, [g.find('p1', 'hand', V.c3)]);
};

describe('OP08-079 Kaido', () => {
  it('trash 1 card from hand; if played this turn, trashes an opponent Character with cost 7 or less, then the opponent trashes 1 card from hand', () => {
    const g = start();
    run(g);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', C8))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c1)]);
    expect(idsOf(g, 'p2', 'trash').sort()).toEqual([V.c1, V.c7].sort());
    expect(idsOf(g, 'p2', 'characters')).toEqual([C8, V.c6]);
    expect(hand(g, 'p2')).toEqual([V.c2]);
    expect(trash(g, 'p1')).toEqual([V.c3]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('"up to 1": the opponent still trashes a card when you trash no Character', () => {
    const g = start();
    run(g);
    none(g);
    pick(g, [g.find('p2', 'hand', V.c2)]);
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
    expect(hand(g, 'p2')).toEqual([V.c1]);
  });

  it('a Character that was not played this turn: the hand card is trashed and nothing else happens', () => {
    const g = start(false);
    run(g);
    expect(dec(g)?.kind).toBe('main');
    expect(trash(g, 'p1')).toEqual([V.c3]);
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
    expect(hand(g, 'p2')).toHaveLength(2);
  });

  it('with an empty opponent hand only the Character is trashed', () => {
    const g = start(true, []);
    run(g);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(dec(g)?.kind).toBe('main');
    expect(idsOf(g, 'p2', 'characters')).toEqual([V.c7, C8]);
  });

  it('once per turn, and not without a card in hand to trash', () => {
    const g = start();
    const id = g.find('p1', 'characters', ID);
    run(g);
    none(g);
    pick(g, [g.find('p2', 'hand', V.c1)]);
    expect(offeredAb(g, id, 'activate')).toBe(false);
    const h = mk({ characters: [{ card: ID, playedThisTurn: true }], hand: [] });
    expect(offeredAb(h, h.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
