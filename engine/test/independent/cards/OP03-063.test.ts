/**
 * OP03-063 Zambai (Purple Character, cost 3, 2000, no Counter, {Water Seven}/{The Franky Family}).
 * "[Blocker] [On Play] DON!! −1 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): If your Leader has the [Water Seven] type, draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  blockers,
  decline,
  deckIds,
  donOf,
  fillN,
  handIds,
  kind,
  LD,
  mine,
  offered,
  oppAttackLeader,
  payDon,
  playCard,
  SC,
  theirs,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-063';
const deck = [SC.c5, SC.c4, ...fillN(SC.purpleFill, 13)];
const game = (leader: string = LD.ws, active = 10) =>
  mine({ hand: [ME], deck, costArea: { active, rested: 0 } }, {}, leader);

describe('OP03-063 Zambai', () => {
  it('[Blocker]: Zambai can be declared as a blocker', () => {
    const g = theirs({ characters: [ME] });
    oppAttackLeader(g);
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('[On Play] with a [Water Seven] Leader: pay DON!! −1, then draw 1 card (the top card)', () => {
    const g = game();
    playCard(g, ME);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    expect(handIds(g)).toEqual([SC.c5]);
    expect(deckIds(g)).toHaveLength(14);
  });

  it('DON!! −1 returns exactly 1 DON!! card to the DON!! deck (10 on the field, 1 returned)', () => {
    const g = game();
    playCard(g, ME);
    accept(g);
    payDon(g, 1);
    const d = donOf(g, 'p1');
    expect(d.active + d.rested).toBe(9);
    expect(d.deck).toBe(1);
  });

  it('draws exactly 1 card, not 2', () => {
    const g = game();
    playCard(g, ME);
    accept(g);
    payDon(g, 1);
    expect(handIds(g)).toHaveLength(1);
  });

  it('declining the cost: no draw and no DON!! returned', () => {
    const g = game();
    playCard(g, ME);
    decline(g);
    expect(handIds(g)).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });

  it('a Leader without the [Water Seven] type: no card is drawn', () => {
    const g = game(LD.impel);
    playCard(g, ME);
    if (offered(g, 'p1')) {
      accept(g);
      payDon(g, 1);
    }
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(15);
  });

  it('a Leader of the [Galley-La Company]/[Water Seven] types (Iceburg) counts as [Water Seven]', () => {
    const g = game(LD.ws);
    playCard(g, ME);
    accept(g);
    payDon(g, 1);
    expect(handIds(g)).toHaveLength(1);
  });

  it('exactly 3 DON!! on the field: the cost is paid for Zambai itself and none is left to return', () => {
    const g = game(LD.ws, 3);
    playCard(g, ME);
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1, 'costRested');
    expect(handIds(g)).toEqual([SC.c5]);
  });

  it('the Character stays on the field after the effect resolves', () => {
    const g = game();
    playCard(g, ME);
    accept(g);
    payDon(g, 1);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });
});
