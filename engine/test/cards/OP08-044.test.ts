/** OP08-044 Kingdew. */
import { describe, expect, it } from 'vitest';
import { dec, pick, BLUE } from './helpers.ts';
import { activate, EVENT, mk, offeredAb, RED, WB3, WB4 } from './helpers-op08g2.ts';

const ID = 'OP08-044';
const AB = 'activate';
const board = (hand: string[]) => mk(RED, { characters: [ID], hand });

describe('OP08-044 Kingdew', () => {
  it('[Activate: Main][Once Per Turn] reveal 2 {Whitebeard Pirates} cards from your hand: this Character gains +2000 power this turn', () => {
    const g = board([WB3, WB4, BLUE]);
    const me = g.find('p1', 'characters', ID);
    activate(g, me, AB);
    pick(g, [g.find('p1', 'hand', WB3), g.find('p1', 'hand', WB4)]);
    expect(g.power(me)).toBe(6000);
    expect(g.zone('p1', 'hand')).toHaveLength(3); // revealed, not discarded
    g.act({ type: 'endTurn' });
    expect(g.power(me)).toBe(4000);
  });

  it('needs 2 such cards in hand: other cards do not count', () => {
    const g = board([WB3, BLUE, EVENT]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('Once Per Turn: not offered a second time even with 2 more cards', () => {
    const g = board([WB3, WB4, WB3, WB4]);
    const me = g.find('p1', 'characters', ID);
    activate(g, me, AB);
    pick(g, [g.find('p1', 'hand', WB3, 0), g.find('p1', 'hand', WB4, 0)]);
    expect(offeredAb(g, me, AB)).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with exactly 2 matching cards the reveal is offered', () => {
    const g = board([WB4, WB4]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
  });
});
