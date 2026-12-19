/**
 * OP07-085 Stussy (Character, Black, cost 9, 9000, CP0).
 *
 * Card text (cards/data):
 *   "[On Play] You may trash 1 of your Characters: K.O. up to 1 of your opponent's Characters."
 *
 * Rulings: Q20 (with 0 other Characters on my field, Stussy can be played and trash itself as the
 * cost, then K.O. 1 of the opponent's Characters).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseIfAsked,
  chooseNone,
  decline,
  myTurn,
  offered,
  RED,
  sortedIds,
  VAN,
} from './kit.ts';
import { CARD, LEAD, side } from './helpers-op07-ind-g1.ts';

const STUSSY = 'OP07-085';

function game(mine: Parameters<typeof side>[2] = {}, opp: Parameters<typeof side>[2] = {}) {
  return myTurn(
    side('OP07-079', CARD.nero, { hand: [STUSSY], costArea: { active: 9, rested: 0 }, ...mine }),
    side(LEAD.luffy, RED, { characters: [VAN.marco, VAN.thatch], ...opp }),
  );
}

function playStussy(g: ReturnType<typeof game>) {
  play(g, g.find('p1', 'hand', STUSSY));
}

describe('OP07-085 Stussy: [On Play] you may trash 1 of your Characters: K.O. up to 1 opposing Character', () => {
  it('happy path: trash Hajrudin as the cost, K.O. Marco', () => {
    const g = game({ characters: [VAN.hajrudin] });
    playStussy(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    choose(g, [g.find('p1', 'characters', VAN.hajrudin)]);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.hajrudin]);
    expect(sortedIds(g, 'p2', 'trash')).toEqual([VAN.marco]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.thatch]);
  });

  it('Q20: with no other Characters, Stussy trashes itself as the cost and the K.O. still happens', () => {
    const g = game();
    playStussy(g);
    const stussy = g.find('p1', 'characters', STUSSY);
    accept(g);
    // The only candidate for the cost may be taken without asking.
    chooseIfAsked(g, [stussy]);
    choose(g, [g.find('p2', 'characters', VAN.thatch)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([STUSSY]);
    expect(sortedIds(g, 'p2', 'trash')).toEqual([VAN.thatch]);
  });

  it('there is no cost limit on the K.O.: a cost 6 Character is a legal target', () => {
    const g = game({ characters: [VAN.hajrudin] });
    playStussy(g);
    accept(g);
    choose(g, [g.find('p1', 'characters', VAN.hajrudin)]);
    expect(choiceCards(g).sort()).toEqual([VAN.marco, VAN.thatch].sort());
  });

  it('the cost choices are my own Characters (Stussy included), never the opponent’s', () => {
    const g = game({ characters: [VAN.hajrudin] });
    playStussy(g);
    accept(g);
    expect(choiceCards(g).sort()).toEqual([STUSSY, VAN.hajrudin].sort());
  });

  it('"You may": declining trashes nothing and K.O.s nothing', () => {
    const g = game({ characters: [VAN.hajrudin] });
    playStussy(g);
    decline(g);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([]);
    expect(sortedIds(g, 'p2', 'characters')).toHaveLength(2);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([STUSSY, VAN.hajrudin].sort());
  });

  it('"up to 1": the cost is paid but choosing no target K.O.s nobody', () => {
    const g = game({ characters: [VAN.hajrudin] });
    playStussy(g);
    accept(g);
    choose(g, [g.find('p1', 'characters', VAN.hajrudin)]);
    chooseNone(g);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.hajrudin]);
    expect(sortedIds(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('only 1 Character is K.O.’d', () => {
    const g = game({ characters: [VAN.hajrudin] });
    playStussy(g);
    accept(g);
    choose(g, [g.find('p1', 'characters', VAN.hajrudin)]);
    choose(g, [g.find('p2', 'characters', VAN.thatch)]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.marco]);
  });

  it('the opponent’s Leader is not a K.O. target', () => {
    const g = game({ characters: [VAN.hajrudin] });
    playStussy(g);
    accept(g);
    choose(g, [g.find('p1', 'characters', VAN.hajrudin)]);
    expect(choiceCards(g)).not.toContain(LEAD.luffy);
  });

  it('with no opposing Characters the cost may still be paid but nothing is K.O.’d', () => {
    const g = game({ characters: [VAN.hajrudin] }, { characters: [] });
    playStussy(g);
    if (offered(g, 'p1')) {
      accept(g);
      choose(g, [g.find('p1', 'characters', VAN.hajrudin)]);
    }
    expect(sortedIds(g, 'p2', 'trash')).toEqual([]);
  });
});
