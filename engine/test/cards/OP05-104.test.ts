/** OP05-104 Conis: [On Play] you may place 1 of your Stages at the bottom of your deck: draw 1 card and trash 1 card from your hand. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, hand, pick, play, V } from './helpers.ts';
import { mk } from './helpers-a09g1.ts';

const ID = 'OP05-104';
const STAGE = 'OP04-096';

const start = (p1: object = {}, p2: object = {}) =>
  mk({ hand: [ID, V.c1], deck: [V.c2, V.c3], costArea: { active: 3, rested: 0 }, ...p1 }, p2);

describe('OP05-104 Conis', () => {
  it('places your Stage at the bottom of the deck, draws 1 and trashes 1 card from the hand', () => {
    const g = start({ stage: STAGE });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c3, STAGE]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
  });

  it('the trashed card may be the one just drawn', () => {
    const g = start({ stage: STAGE });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('"you may": declining keeps the Stage and does nothing', () => {
    const g = start({ stage: STAGE });
    play(g, ID);
    decline(g);
    expect(g.zone('p1', 'stage')).toHaveLength(1);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('without a Stage the cost cannot be paid and nothing happens', () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it("only your own Stage can be placed, not the opponent's", () => {
    const g = start({}, { stage: STAGE });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'stage')).toHaveLength(1);
  });
});
