/** OP03-063 Zambai. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, hand, payDon, play } from './helpers.ts';
import { ca, inert, mk, RED_LEADER, WS_LEADER } from './helpers-op03g3.ts';

const ID = 'OP03-063';
const start = (leader: string, active = 6) => {
  const g = mk({ leader, hand: [ID], costArea: ca(active) });
  return inert(g);
};

describe('OP03-063 Zambai', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play] DON!! -1: with a {Water Seven} Leader, draws 1 card', () => {
    const g = start(WS_LEADER);
    play(g, ID);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    payDon(g);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(don(g, 'p1').deck).toBe(5); // 4 default + 1 returned (3 rested to play it)
  });

  it('the Leader check follows the cost colon: with another Leader the DON!! is still returned and nothing is drawn', () => {
    const g = start(RED_LEADER);
    play(g, ID);
    accept(g);
    payDon(g);
    expect(hand(g, 'p1')).toHaveLength(0);
    expect(don(g, 'p1').deck).toBe(5);
  });

  it('declining the DON!! -1 draws nothing and returns no DON!!', () => {
    const g = start(WS_LEADER);
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(0);
    expect(don(g, 'p1').deck).toBe(4);
  });

  it('the DON!! returned may be a rested one (the field includes the rested cost area)', () => {
    const g = start(WS_LEADER, 3);
    play(g, ID); // all 3 DON!! are rested to pay for it
    accept(g);
    payDon(g);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 2, deck: 8 });
  });
});
