/** OP08-119 Kaido & Linlin. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, payDon, trash, V } from './helpers.ts';
import { attackLeader, ids, mk } from './helpers-op08g1.ts';

const ID = 'OP08-119';
const start = (active = 10) =>
  mk(
    {
      characters: [ID, V.c3],
      costArea: { active, rested: 0 },
      deck: [V.c2, V.c4],
      life: [V.c1, V.c1],
    },
    { characters: [V.c6, V.c7], life: [V.c4, V.c5, V.c5] },
  );
/** Attack and pay DON!! -10; stops at the next question. */
const go = (g: ReturnType<typeof start>) => {
  attackLeader(g, g.find('p1', 'characters', ID));
  accept(g);
  payDon(g);
};

describe('OP08-119 Kaido & Linlin', () => {
  it('[When Attacking] DON!! -10: K.O.s every other Character, adds the top deck card to your Life, trashes 1 opposing Life card', () => {
    const g = start();
    go(g);
    accept(g); // the deck card to your Life
    accept(g); // the opposing Life card to the trash
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(don(g, 'p1').deck).toBe(10);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c2, V.c1, V.c1]);
    expect(g.zone('p2', 'life').map((c) => c.card)).toEqual([V.c5, V.c5]);
    expect(trash(g, 'p2').sort()).toEqual([V.c4, V.c6, V.c7].sort());
    expect(trash(g, 'p1')).toEqual([V.c3]);
  });

  it('QA R13: Characters of both players are K.O.d, but not Kaido & Linlin himself', () => {
    const g = start();
    go(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('"up to 1": the deck card may stay and the opposing Life card may be kept', () => {
    const g = start();
    go(g);
    decline(g);
    decline(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expect(g.zone('p2', 'life')).toHaveLength(3);
    expect(g.zone('p2', 'characters')).toHaveLength(0); // the K.O. is not optional
  });

  it('the Life card is trashed, not damage: no [Trigger] decision is given to the opponent', () => {
    const g = start();
    go(g);
    accept(g);
    accept(g);
    expect(dec(g)?.kind).not.toBe('trigger');
  });

  it('declining the DON!! -10 changes nothing; with fewer than 10 DON!! it cannot be paid', () => {
    const g = start();
    attackLeader(g, g.find('p1', 'characters', ID));
    decline(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    const h = start(9);
    attackLeader(h, h.find('p1', 'characters', ID));
    expectDecision(h, 'block', 'p2'); // the ability is not offered at all
    expect(h.zone('p2', 'characters')).toHaveLength(2);
  });
});
