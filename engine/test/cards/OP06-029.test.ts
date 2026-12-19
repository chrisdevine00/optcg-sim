/** OP06-029 Daruma. */
import { describe, expect, it } from 'vitest';
import { dec, hand, V } from './helpers.ts';
import { attackLeader, mk } from './helpers-a09g1.ts';

const ID = 'OP06-029';
const NFP = 'OP06-020';
const CA = { active: 5, rested: 0 };
const daruma = { card: ID, don: 1 };

describe('OP06-029 Daruma', () => {
  it('[DON!! x1][When Attacking][Once Per Turn] with a {New Fish-Man Pirates} Leader: set this Character active, +1000 power, then add 1 Life to hand', () => {
    const g = mk({ leader: NFP, characters: [daruma], costArea: CA, life: [V.c1, V.c2, V.c3] });
    const id = g.find('p1', 'characters', ID);
    attackLeader(g, id);
    expect(g.card(id).rested).toBe(false);
    expect(g.power(id)).toBe(4000 + 1000 + 1000);
    expect(g.life('p1')).toBe(2);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('with another Leader nothing happens and Daruma stays rested from attacking', () => {
    const g = mk({ characters: [daruma], costArea: CA, life: [V.c1, V.c2] });
    const id = g.find('p1', 'characters', ID);
    attackLeader(g, id);
    expect(g.card(id).rested).toBe(true);
    expect(g.life('p1')).toBe(2);
  });

  it('needs a DON!! given', () => {
    const g = mk({ leader: NFP, characters: [ID], costArea: CA, life: [V.c1, V.c2] });
    const id = g.find('p1', 'characters', ID);
    attackLeader(g, id);
    expect(g.card(id).rested).toBe(true);
    expect(g.life('p1')).toBe(2);
  });

  it('Once Per Turn: it can attack again after being set active, but the effect does not repeat', () => {
    const g = mk({ leader: NFP, characters: [daruma], costArea: CA, life: [V.c1, V.c2, V.c3] });
    const id = g.find('p1', 'characters', ID);
    attackLeader(g, id);
    if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
    if (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(2);
    attackLeader(g, id);
    expect(g.life('p1')).toBe(2);
    expect(g.card(id).rested).toBe(true);
  });

  it('the Life card goes to the hand and no [Trigger] is asked', () => {
    const g = mk({ leader: NFP, characters: [daruma], costArea: CA, life: [V.c3, V.c2] });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(dec(g)?.kind).toBe('block');
  });
});
