/**
 * OP05-073 Miss Doublefinger(Zala) (Character, Purple, cost 4, 4000, Counter +2000, Baroque Works).
 *
 * Card text: "[On Play] You may trash 1 card from your hand: Add up to 1 DON!! card from your DON!!
 * deck and rest it. [Trigger] DON!! −1 (You may return the specified number of DON!! cards from your
 * field to your DON!! deck.): Play this card."
 */
import { describe, expect, it } from 'vitest';
import { attack, passBlock } from '../helpers.ts';
import {
  accept,
  act,
  charIds,
  decline,
  decision,
  donOf,
  fillN,
  handIds,
  mine,
  offered,
  payDon,
  payWith,
  playCard,
  SC,
  takeMost,
  theirs,
  trashIds,
} from './helpers-op05-ind-g3.ts';
import { PURPLE } from './kit.ts';

const ME = 'OP05-073';

function onPlay(hand: string[], don = { active: 4, rested: 0 }) {
  const g = mine({ hand: [ME, ...hand], costArea: don });
  playCard(g, ME);
  return g;
}

function triggerGame(don: { active: number; rested: number }, hand: string[] = [SC.c2]) {
  const g = theirs({ life: [ME, ...fillN(PURPLE, 3)], hand, costArea: don });
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP05-073 Miss Doublefinger(Zala)', () => {
  it('[On Play]: trash 1 card, add 1 DON!! from the DON!! deck, rested', () => {
    const g = onPlay([SC.c2], { active: 4, rested: 0 });
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c2)]);
    takeMost(g);
    expect(trashIds(g)).toEqual([SC.c2]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 5, deck: 5 });
  });

  it('"You may": declining pays nothing and adds nothing', () => {
    const g = onPlay([SC.c2]);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(handIds(g)).toEqual([SC.c2]);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 4, deck: 6 });
  });

  it('the card to trash is my choice among several', () => {
    const g = onPlay([SC.c2, SC.c3]);
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c3)]);
    takeMost(g);
    expect(trashIds(g)).toEqual([SC.c3]);
    expect(handIds(g)).toEqual([SC.c2]);
  });

  it('with an empty hand the cost cannot be paid: no DON!! is added', () => {
    const g = onPlay([]);
    if (offered(g, 'p1')) decline(g);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 4, deck: 6 });
  });

  it('empty DON!! deck: the card is trashed but no DON!! is added', () => {
    const g = onPlay([SC.c2], { active: 10, rested: 0 });
    // cost 4 is paid from the 10 active DON!!
    if (offered(g, 'p1')) accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c2)]);
    takeMost(g);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 0 });
  });

  it('[Trigger]: pay DON!! −1 to play this card from Life', () => {
    const g = triggerGame({ active: 3, rested: 0 });
    act(g, { type: 'trigger', activate: true });
    payDon(g, 1);
    expect(charIds(g)).toContain(ME);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('[Trigger] declined: the card goes to hand and is not played', () => {
    const g = triggerGame({ active: 3, rested: 0 });
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g)).toContain(ME);
    expect(charIds(g)).toEqual([]);
  });

  it('[Trigger] with 0 DON!! on the field the cost cannot be paid: it is not played', () => {
    const g = triggerGame({ active: 0, rested: 0 });
    if (
      decision(g)?.kind === 'trigger' &&
      g.legal().some((a) => a.type === 'trigger' && a.activate)
    ) {
      act(g, { type: 'trigger', activate: true });
    }
    expect(charIds(g)).toEqual([]);
  });

  it('[Trigger] play also fires [On Play]: the optional trash-for-DON!! is offered', () => {
    const g = triggerGame({ active: 3, rested: 0 });
    act(g, { type: 'trigger', activate: true });
    payDon(g, 1);
    expect(offered(g, 'p1')).toBe(true);
  });
});
