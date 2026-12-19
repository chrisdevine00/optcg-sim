/**
 * OP07-006 Sterry (Character, Red, cost 1, 1000, Counter +1000, type Goa Kingdom).
 *
 * Card text (cards/data):
 *   "[On Play] You may give your 1 active Leader −5000 power during this turn: Draw 1 card and trash
 *    1 card from your hand."
 *
 * Rules relied on: "You may" cost (CR 8-3); an active Leader is one that is not rested; "during
 * this turn" ends in the End Phase (RL-09); the cost is paid before the effect resolves.
 */
import { describe, expect, it } from 'vitest';
import { act, endTurn, fill } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  decline,
  game,
  kind,
  offered,
  playCard,
  RED,
  sortedIds,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-006';
const A = 'OP01-010';
const DRAWN = 'OP01-023';

function setup(leaderRested = false, hand: string[] = [ME, A]) {
  return game({
    leader: { card: 'ST01-001', rested: leaderRested },
    hand,
    costArea: { active: 1, rested: 0 },
    deck: [DRAWN, ...fill(RED, 14)],
  });
}

describe('OP07-006 Sterry: [On Play] Leader −5000: draw 1, trash 1', () => {
  it('happy path: the Leader drops to 0 power, a card is drawn, then one card is trashed', () => {
    const g = setup();
    playCard(g, ME);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(0);
    // Hand now holds the old card and the drawn card; the trash is a choice from both.
    expect(choiceCards(g)).toEqual([A, DRAWN].sort());
    choose(g, [g.zone('p1', 'hand').find((c) => c.card === A)!.instance]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([DRAWN]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([A]);
    expect(g.zone('p1', 'deck')).toHaveLength(14);
  });

  it('the drawn card may be the one trashed', () => {
    const g = setup();
    playCard(g, ME);
    accept(g);
    choose(g, [g.zone('p1', 'hand').find((c) => c.card === DRAWN)!.instance]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([A]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([DRAWN]);
  });

  it('"You may": declining leaves the Leader at 5000, no draw, no trash', () => {
    const g = setup();
    playCard(g, ME);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([A]);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('a rested Leader cannot pay: no draw, no trash, power unchanged', () => {
    const g = setup(true);
    playCard(g, ME);
    if (kind(g) === 'optional' && !offered(g, 'p1')) throw new Error('unusable question left open');
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([A]);
    expect(kind(g)).toBe('main');
  });

  it('"during this turn": the Leader is back to 5000 power next turn', () => {
    const g = setup();
    playCard(g, ME);
    accept(g);
    choose(g, [g.zone('p1', 'hand').find((c) => c.card === A)!.instance]);
    expect(g.power(g.leader('p1'))).toBe(0);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with an empty hand otherwise, the drawn card must be the one trashed', () => {
    const g = setup(false, [ME]);
    playCard(g, ME);
    accept(g);
    if (kind(g) === 'choose') choose(g, [g.zone('p1', 'hand')[0]!.instance]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([DRAWN]);
  });

  it('Sterry himself stays on the field either way', () => {
    const g = setup();
    playCard(g, ME);
    decline(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
    void act;
  });
});
