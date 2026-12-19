/**
 * OP05-085 Nefeltari Cobra (Character, Black, cost 2, 1000, Counter +1000, Alabasta).
 *
 * Card text: "[Blocker] [On Play] Trash 1 card from the top of your deck."
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import {
  blockers,
  deckIds,
  decision,
  LD,
  mine,
  playCard,
  SC,
  theirs,
  trashIds,
} from './helpers-op05-ind-g3.ts';

const ME = 'OP05-085';
const cast = (deck: string[] = [SC.c3, SC.c4, SC.c5, SC.c2]) =>
  mine(
    { hand: [ME], deck, costArea: { active: 2, rested: 0 } },
    { deck: [SC.c6, SC.c7, SC.c6] },
    LD.black,
    'OP02-097',
  );

describe('OP05-085 Nefeltari Cobra', () => {
  it('[On Play]: trashes the top card of my deck', () => {
    const g = cast();
    playCard(g, ME);
    expect(trashIds(g)).toEqual([SC.c3]);
    expect(deckIds(g)).toEqual([SC.c4, SC.c5, SC.c2]);
  });

  it('exactly 1 card is trashed', () => {
    const g = cast();
    playCard(g, ME);
    expect(trashIds(g)).toHaveLength(1);
  });

  it('it is mandatory: no decision is asked', () => {
    const g = cast();
    playCard(g, ME);
    expect(decision(g)?.kind).toBe('main');
  });

  it("the opponent's deck is untouched", () => {
    const g = cast();
    playCard(g, ME);
    expect(g.zone('p2', 'deck')).toHaveLength(3);
    expect(trashIds(g, 'p2')).toEqual([]);
  });

  it('a 1-card deck is emptied by it', () => {
    const g = cast([SC.c3]);
    playCard(g, ME);
    expect(deckIds(g)).toEqual([]);
    expect(trashIds(g)).toEqual([SC.c3]);
  });

  it('the Character is on the field after the play', () => {
    const g = cast();
    playCard(g, ME);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });

  it('[Blocker]: it can block an attack on my Leader', () => {
    const g = theirs({ characters: [ME] }, { characters: [SC.c5] }, LD.black, 'OP02-097');
    attack(g, g.find('p2', 'characters', SC.c5), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('[On Play] does not fire again when it blocks', () => {
    const g = theirs(
      { characters: [ME], deck: [SC.c3, SC.c4, SC.c5] },
      { characters: [SC.c5] },
      LD.black,
      'OP02-097',
    );
    attack(g, g.find('p2', 'characters', SC.c5), g.leader('p1'));
    g.act({ type: 'block', blocker: g.find('p1', 'characters', ME) });
    expect(trashIds(g)).toEqual([]);
  });
});
