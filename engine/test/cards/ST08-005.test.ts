/** ST08-005 Shanks. QA-ST08 Q2. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, ids, mk, pick, play, V } from './helpers-st0109g5.ts';

const ID = 'ST08-005';
const start = (p1: object = {}, p2: object = {}) =>
  mk(
    { hand: [ID, V.c5], characters: [V.c1, V.c2], ...p1 },
    { characters: [V.c1, V.c2, V.c3], ...p2 },
  );

describe('ST08-005 Shanks', () => {
  it('[On Play] trash 1 card from hand: K.O. all Characters with a cost of 1 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expect(ids(g, 'p1', 'trash').sort()).toEqual([V.c1, V.c5].sort());
    expect(ids(g, 'p1', 'characters')).toEqual([V.c2, ID]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2, V.c3]);
  });

  it('Q2: it K.O.s your own Characters with a cost of 1 or less too, with no choice', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expect(ids(g, 'p1', 'characters')).not.toContain(V.c1);
    expect(ids(g, 'p1', 'characters')).toContain(V.c2);
    expect(ids(g, 'p1', 'trash')).toContain(V.c1);
    expect(dec(g)?.kind).toBe('main');
  });

  it('the cost is optional: declining it K.O.s nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(ids(g, 'p1', 'characters')).toContain(V.c1);
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
    expect(ids(g, 'p1', 'hand')).toEqual([V.c5]);
  });

  it('with no other card in hand the effect cannot be activated', () => {
    const g = start({ hand: [ID] });
    play(g, ID);
    expect(ids(g, 'p1', 'characters')).toContain(V.c1);
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('a Character with a higher cost stays, and so does Shanks himself', () => {
    const g = start({ characters: ['ST08-006'] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expect(ids(g, 'p1', 'characters')).toContain(ID);
    expect(ids(g, 'p1', 'characters')).toContain('ST08-006');
  });
});
