/**
 * OP07-030 Pappag (Character, Green, cost 2, 0 power, Counter +2000, type Animal).
 *
 * Card text (cards/data):
 *   "If you have a [Camie] Character, this Character gains [Blocker]. (After your opponent declares
 *    an attack, you may rest this card to make it the new target of the attack.)"
 *
 * Rules relied on: the condition is a live check of my Characters in play by name (CR 2-4-1); a
 * Camie in hand does not count; CR 10-1-4-1 [Blocker]; Counter +2000 is usable from hand.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passBlock, passCounter } from '../helpers.ts';
import {
  canCounterWith,
  game,
  LEAD,
  playCard,
  RED,
  SC,
  side,
  sortedIds,
  theirTurn,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-030';
const CAMIE = SC.camie; // OP03-101
const CAMIE_GREEN = 'EB03-015'; // Camie, Green, cost 2 (also named Camie)

function defend(chars: (string | { card: string; rested?: boolean })[], oppChars: string[] = []) {
  return theirTurn(
    side(LEAD.shanks, RED, { characters: chars }),
    side(LEAD.luffy, RED, { characters: oppChars }),
  );
}

describe('OP07-030 Pappag: [Blocker] while I have a [Camie] Character', () => {
  it('with a [Camie] Character, Pappag has [Blocker] and can block', () => {
    const g = defend([ME, CAMIE]);
    const pappag = g.find('p1', 'characters', ME);
    expect(g.card(pappag).keywords).toContain('Blocker');
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([pappag]);
    act(g, { type: 'block', blocker: pappag });
    passCounter(g);
    expect(g.life('p1')).toBe(4);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });

  it('without a [Camie] Character, Pappag has no [Blocker]', () => {
    const g = defend([ME, SC.c1p3]);
    expect(g.card(g.find('p1', 'characters', ME)).keywords).not.toContain('Blocker');
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('any Character named [Camie] counts (the Green EB03-015 too)', () => {
    const g = defend([ME, CAMIE_GREEN]);
    expect(g.card(g.find('p1', 'characters', ME)).keywords).toContain('Blocker');
  });

  it('a rested [Camie] still counts: "you have" a Character', () => {
    const g = defend([ME, { card: CAMIE, rested: true }]);
    expect(g.card(g.find('p1', 'characters', ME)).keywords).toContain('Blocker');
  });

  it('only my Characters count: an opposing [Camie] gives nothing', () => {
    const g = defend([ME], [CAMIE]);
    expect(g.card(g.find('p1', 'characters', ME)).keywords).not.toContain('Blocker');
  });

  it('a [Camie] in hand does not count', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { characters: [ME], hand: [CAMIE] }),
      side(LEAD.luffy, RED),
    );
    expect(g.card(g.find('p1', 'characters', ME)).keywords).not.toContain('Blocker');
  });

  it('the condition is live: playing a [Camie] turns [Blocker] on', () => {
    const g = game({ characters: [ME], hand: [CAMIE], costArea: { active: 1, rested: 0 } });
    const pappag = g.find('p1', 'characters', ME);
    expect(g.card(pappag).keywords).not.toContain('Blocker');
    playCard(g, CAMIE);
    expect(g.card(pappag).keywords).toContain('Blocker');
  });

  it('[Camie] herself has no [Blocker]: only Pappag can block', () => {
    const g = defend([ME, CAMIE]);
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('Counter +2000 from hand: with 7000 attacker, Pappag as counter raises the Leader to 7000', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { hand: [ME] }),
      side(LEAD.luffy, RED, { characters: [SC.c5p7] }),
    );
    attack(g, g.find('p2', 'characters', SC.c5p7), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, g.find('p1', 'hand', ME))).toBe(true);
    act(g, {
      type: 'counter',
      card: g.find('p1', 'hand', ME),
      target: g.leader('p1'),
    });
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});
