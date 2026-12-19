/** OP08-101 Charlotte Angel. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { expectDecision, trash } from './helpers.ts';
import { activate, BMP_LEADER, ids, mk, offeredAb, RED_LEADER, V } from './helpers-op08g4.ts';

const ID = 'OP08-101';
const AB = 'activate';
const lifeOf = (g: ReturnType<typeof mk>) => g.zone('p1', 'life').map((c) => c.card);
const start = (leader = BMP_LEADER, extra = {}) =>
  mk({ leader, characters: [ID], life: [V.c1, V.c2, V.c3], deck: [V.c4, V.c5, V.c6], ...extra });

describe('OP08-101 Charlotte Angel', () => {
  it('[Activate: Main]: trash the top Life card; with a {Big Mom Pirates} Leader, the top deck card goes to the top of Life at the end of the turn', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(lifeOf(g)).toEqual([V.c2, V.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(3); // not yet
    g.act({ type: 'endTurn' });
    expect(lifeOf(g)).toEqual([V.c4, V.c2, V.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });

  it('with another Leader the Life card is still trashed and nothing is added', () => {
    const g = start(RED_LEADER);
    activate(g, g.find('p1', 'characters', ID), AB);
    g.act({ type: 'endTurn' });
    expect(lifeOf(g)).toEqual([V.c2, V.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('the ability is optional to use: offered, and nothing is paid until it is activated', () => {
    const g = start();
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
    expectDecision(g, 'main', 'p1');
    expect(lifeOf(g)).toEqual([V.c1, V.c2, V.c3]);
  });

  it('[Once Per Turn]: not offered again; with no Life the cost cannot be paid', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
    const h = start(BMP_LEADER, { life: [] });
    expect(offeredAb(h, h.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('the card is added at the end of the turn even if Angel has left the field (reading R7)', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    g.state = applyOp(g.state, {
      op: 'trashFromField',
      card: g.find('p1', 'characters', ID),
      by: 'p2',
    }).state;
    g.act({ type: 'endTurn' });
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(lifeOf(g)).toEqual([V.c4, V.c2, V.c3]);
  });
});
