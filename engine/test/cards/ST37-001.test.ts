/** ST37-001 Monkey.D.Luffy (Leader). */
import { describe, expect, it } from 'vitest';
import { SCRIPTS, loadAllScripts } from '@optcg/cards';
import { DECK_RULES } from '../../src/defs.ts';
import { deckIssues } from '../../src/index.ts';
import { cards } from '../fixtures/index.ts';
import { BLUE, hand, pick, play, times, trash } from './helpers.ts';
import { CHOPPER, finishAttack, leaderAttacks, mine } from './helpers-st37.ts';

const ID = 'ST37-001';

describe('ST37-001 Monkey.D.Luffy (Leader)', () => {
  const start = (cards: string[], deck = times(10, BLUE)) =>
    mine({ leader: ID, hand: cards, deck });
  it('[When Attacking] draws 2 cards, and at the end of the turn you trash down to 7', () => {
    const g = start(times(7, CHOPPER));
    leaderAttacks(g);
    expect(hand(g, 'p1')).toHaveLength(9);
    finishAttack(g);
    expect(trash(g, 'p1')).toEqual([]);
    g.act({ type: 'endTurn' });
    for (let i = 0; i < 2; i++) pick(g, [g.find('p1', 'hand', CHOPPER)]);
    expect(hand(g, 'p1')).toHaveLength(7);
    expect(trash(g, 'p1')).toEqual([CHOPPER, CHOPPER]);
  });
  it('with exactly 7 cards at the end of the turn nothing is trashed', () => {
    const g = start(times(5, CHOPPER));
    leaderAttacks(g);
    finishAttack(g);
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p2');
    expect(hand(g, 'p1')).toHaveLength(7);
  });
  it('QA: a hand of 8 or more reduced to 7 before the end of the turn loses nothing more', () => {
    const g = start(times(7, 'ST37-004').slice(0, 6));
    leaderAttacks(g);
    finishAttack(g);
    expect(hand(g, 'p1')).toHaveLength(8);
    play(g, CHOPPER);
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p2');
    expect(hand(g, 'p1')).toHaveLength(7);
  });
  it('without an attack a hand above 7 is kept', () => {
    const g = start(times(9, CHOPPER));
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p2');
    expect(hand(g, 'p1')).toHaveLength(9);
  });

  it('QA: the deck takes any card with {Alabasta} among its types, and no other', async () => {
    await loadAllScripts();
    expect(DECK_RULES[ID]).toEqual(SCRIPTS[ID]!.rules);
    const banned = (main: string[]) =>
      deckIssues({ leader: ID, main }, cards(), 'free')
        .filter((x) => x.code === 'deckRestriction')
        .flatMap((x) => x.cards);
    // Chopper is {Animal}{Alabasta}{Straw Hat Crew}.
    expect(banned([CHOPPER, 'ST37-009', 'ST37-017'])).toEqual([]);
    expect(banned([CHOPPER, BLUE])).toEqual([BLUE]);
  });
});
