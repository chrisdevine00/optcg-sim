/**
 * OP05-082 Shirahoshi (Character, Black, cost 1, 0 power, Counter +2000, Merfolk).
 *
 * Card text: "[Activate:Main] You may rest this Character and place 2 cards from your trash at the
 * bottom of your deck in any order: If your opponent has 6 or more cards in their hand, your
 * opponent trashes 1 card from their hand."
 * Official Q&A: with 5 or fewer cards in the opponent's hand the cost can still be paid, but the
 * opponent does not trash.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  deckIds,
  decision,
  fillN,
  LD,
  mine,
  pickN,
  SC,
  settleOrder,
  trashIds,
  handIds,
} from './helpers-op05-ind-g3.ts';

const ME = 'OP05-082';
const go = (oppHand: number, trash: string[] = [SC.c2, SC.c3, SC.c4], me: object = { card: ME }) =>
  mine({ characters: [me as never], trash }, { hand: fillN(SC.c5, oppHand) }, LD.black, 'OP02-097');

function use(g: ReturnType<typeof go>) {
  activate(g, g.find('p1', 'characters', ME));
  if (decision(g)?.player === 'p1' && decision(g)?.kind === 'choose') pickN(g, 2);
  settleOrder(g);
  if (decision(g)?.player === 'p2' && decision(g)?.kind === 'choose') pickN(g, 1);
}

describe('OP05-082 Shirahoshi', () => {
  it('opponent has 6 cards: rests, 2 trash cards go to my deck bottom, the opponent trashes 1', () => {
    const g = go(6);
    use(g);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
    expect(trashIds(g)).toHaveLength(1);
    expect(deckIds(g).length).toBe(17);
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    expect(trashIds(g, 'p2')).toHaveLength(1);
  });

  it('Q&A: opponent has 5 cards: cost still paid, nobody trashes', () => {
    const g = go(5);
    use(g);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
    expect(trashIds(g)).toHaveLength(1);
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    expect(trashIds(g, 'p2')).toHaveLength(0);
  });

  it('the opponent trashes only 1 card even with 8 in hand', () => {
    const g = go(8);
    use(g);
    expect(g.zone('p2', 'hand')).toHaveLength(7);
  });

  it('the opponent chooses which card they trash', () => {
    const g = go(6);
    activate(g, g.find('p1', 'characters', ME));
    if (decision(g)?.player === 'p1' && decision(g)?.kind === 'choose') pickN(g, 2);
    settleOrder(g);
    expect(decision(g)).toMatchObject({ kind: 'choose', player: 'p2' });
  });

  it('with fewer than 2 cards in the trash the cost cannot be paid', () => {
    const g = go(6, [SC.c2]);
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('an already rested Shirahoshi cannot activate', () => {
    const g = go(6, [SC.c2, SC.c3], { card: ME, rested: true });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('the 2 cards placed are chosen from my trash (the other stays)', () => {
    const g = go(6, [SC.c2, SC.c3, SC.c4]);
    use(g);
    const bottom = deckIds(g).slice(-2);
    for (const c of bottom) expect([SC.c2, SC.c3, SC.c4]).toContain(c);
    expect(trashIds(g)).toHaveLength(1);
  });

  it('exactly 2 cards in the trash is enough', () => {
    const g = go(6, [SC.c2, SC.c3]);
    use(g);
    expect(trashIds(g)).toEqual([]);
    expect(handIds(g, 'p2')).toHaveLength(5);
  });
});
