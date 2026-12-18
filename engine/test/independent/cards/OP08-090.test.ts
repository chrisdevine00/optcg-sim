/**
 * OP08-090 Hamlet (Black Character, cost 3, 4000, Counter +1000).
 * "[On Play] Play up to 1 [SMILE] type Character card with a cost of 2 or less from your trash."
 * Scenery (vanilla): ST04-009 Ginrummy (SMILE, cost 1), ST04-007 Sheepshead (SMILE, cost 2),
 * OP02-077 Solitaire (SMILE, cost 3), OP02-060 Mohji (cost 1, not SMILE), OP01-012 Sai (cost 2, not SMILE).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  choose,
  donOf,
  drive,
  kind,
  mine,
  offeredCards,
  sorted,
  trash,
  V,
} from './helpers-op08-ind-g4.ts';

const HAMLET = 'OP08-090';
const GIN = 'ST04-009';
const SHEEP = 'ST04-007';
const SOLI = 'OP02-077';

function game(trashCards: string[], p1: object = {}) {
  const g = mine({ hand: [HAMLET], trash: trashCards, ...p1 });
  play(g, g.find('p1', 'hand', HAMLET));
  return g;
}

describe('OP08-090 Hamlet: [On Play] play up to 1 [SMILE] Character with cost 2 or less from the trash', () => {
  it('offers SMILE Characters with cost 2 or less only (cost 3 SMILE and non-SMILE are not offered)', () => {
    const g = game([GIN, SHEEP, SOLI, V.c1, V.c2]);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual(sorted([GIN, SHEEP]));
  });

  it('plays the chosen card from the trash onto the field, active', () => {
    const g = game([GIN, SHEEP]);
    choose(g, [g.find('p1', 'trash', SHEEP)]);
    expect(chars(g)).toContain(SHEEP);
    expect(trash(g)).toEqual([GIN]);
    expect(g.card(g.find('p1', 'characters', SHEEP)).rested).toBe(false);
  });

  it('cost 2 is the boundary: Sheepshead (2) is playable', () => {
    const g = game([SHEEP]);
    expect(offeredCards(g)).toEqual([SHEEP]);
  });

  it('cost 3 SMILE (Solitaire) alone: nothing to play', () => {
    const g = game([SOLI]);
    expect(kind(g)).toBe('main');
    expect(trash(g)).toEqual([SOLI]);
    expect(chars(g)).toEqual([HAMLET]);
  });

  it('"up to 1": may play nothing', () => {
    const g = game([GIN, SHEEP]);
    drive(g, 'p1');
    expect(chars(g)).toEqual([HAMLET]);
    expect(trash(g)).toHaveLength(2);
  });

  it('the played card is free: only Hamlet’s own cost (3) is paid', () => {
    const g = game([SHEEP]);
    choose(g, [g.find('p1', 'trash', SHEEP)]);
    expect(donOf(g, 'p1').active).toBe(7);
  });

  it('only the owner’s own trash is searched: a SMILE card in the opponent’s trash is not offered', () => {
    const g = mine({ hand: [HAMLET] }, { trash: [GIN] });
    play(g, g.find('p1', 'hand', HAMLET));
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('with a full Character area the effect makes room: one Character is trashed and the SMILE card is on the field', () => {
    const g = game([GIN], { characters: [V.c1, V.c2, V.c3, V.c4] });
    // Hamlet is the fifth Character; playing Ginrummy needs a replacement.
    drive(g, 'p1', { want: [g.find('p1', 'trash', GIN), g.find('p1', 'characters', V.c1)] });
    expect(chars(g)).toContain(GIN);
    expect(chars(g)).toHaveLength(5);
  });
});
