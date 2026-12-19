/** OP06-071 Gild Tesoro. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, none, payDon, pick, play } from './helpers.ts';
import { canPick, dn, FILM, FILM_LEADER, mk, V } from './helpers-op06g3.ts';

const ID = 'OP06-071';
const GORDON = FILM.c1; // {FILM} cost 1
const start = (leader: string = FILM_LEADER) =>
  mk({ leader, hand: [ID], costArea: dn(8), trash: [GORDON, FILM.c3, FILM.c4, FILM.c5, V.c2] }, {});
const run = (g: ReturnType<typeof start>) => {
  play(g, ID);
  accept(g);
  payDon(g);
};
const hand = (g: ReturnType<typeof start>) =>
  g
    .zone('p1', 'hand')
    .map((c) => c.card)
    .sort();

describe('OP06-071 Gild Tesoro', () => {
  it('[On Play] DON!! -1: with a {FILM} Leader adds up to 2 {FILM} Characters with a cost of 4 or less from the trash', () => {
    const g = start();
    run(g);
    expect(don(g, 'p1').deck).toBe(3);
    expect(canPick(g, g.find('p1', 'trash', FILM.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'trash', V.c2))).toBe(false); // not {FILM}
    pick(g, [g.find('p1', 'trash', GORDON), g.find('p1', 'trash', FILM.c4)]);
    expect(hand(g)).toEqual([GORDON, FILM.c4].sort());
  });

  it('"up to 2": may add only 1, or none', () => {
    const g = start();
    run(g);
    pick(g, [g.find('p1', 'trash', FILM.c3)]);
    expect(hand(g)).toEqual([FILM.c3]);
    const h = start();
    run(h);
    none(h);
    expect(hand(h)).toEqual([]);
  });

  it('with a Leader that is not {FILM} DON!! -1 is still paid and nothing is added (the If is after the colon)', () => {
    const g = start('ST04-001');
    run(g);
    expect(don(g, 'p1').deck).toBe(3);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g)).toEqual([]);
  });

  it('"DON!! -1" is optional: declining returns nothing and adds nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(2);
    expect(hand(g)).toEqual([]);
  });

  it('the Characters are added, not played: they sit in the hand and the field only holds Tesoro', () => {
    const g = start();
    run(g);
    pick(g, [g.find('p1', 'trash', GORDON)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
