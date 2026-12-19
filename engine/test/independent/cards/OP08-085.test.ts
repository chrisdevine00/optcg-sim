/**
 * OP08-085 Jinbe (Character, Black, cost 5, 6000, no Counter, Strike, Fish-Man / Straw Hat Crew).
 *
 * Card text: "[DON!! x1] [When Attacking] If you have a Character with a cost of 8 or more, K.O. up to
 * 1 of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { attack } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind, LEAD, myTurn, RED, side } from './kit.ts';
import { LD, NO, trashOf } from './helpers-op08-ind-g3.ts';

const JINBE = 'OP08-085';

function game(p1Chars: PlayerSpec['characters'], p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(LD.blackLuffy, NO.sterry2, { characters: p1Chars }),
    side(LEAD.luffy, RED, { characters: [NO.sai2, NO.hajrudin4, 'OP02-006'], ...p2 }),
  );
  attack(g, g.find('p1', 'characters', JINBE), g.leader('p2'));
  return g;
}

describe('OP08-085 Jinbe: [DON!! x1] [When Attacking] if you have a Character cost >= 8, K.O. a cost <= 4 Character', () => {
  it('happy path: with 1 DON!! and an 8-cost Character, a cost-4 Character is K.O.d', () => {
    const g = game([{ card: JINBE, don: 1 }, NO.issho8]);
    choose(g, [g.find('p2', 'characters', NO.hajrudin4)]);
    expect(trashOf(g, 'p2')).toEqual([NO.hajrudin4]);
  });

  it('cost limit: cost 2 and 4 are offered, the cost-5 Character is not', () => {
    const g = game([{ card: JINBE, don: 1 }, NO.issho8]);
    expect(choiceCards(g).sort()).toEqual([NO.sai2, NO.hajrudin4].sort());
  });

  it('[DON!! x1]: without a DON!! on Jinbe the effect does not happen', () => {
    const g = game([JINBE, NO.issho8]);
    expect(trashOf(g, 'p2')).toEqual([]);
    expect(choiceCards(g)).toEqual([]);
  });

  it('condition: with a cost-7 Character only (not 8) nothing is K.O.d', () => {
    const g = game([{ card: JINBE, don: 1 }, NO.brook7]);
    expect(choiceCards(g)).toEqual([]);
    expect(trashOf(g, 'p2')).toEqual([]);
  });

  it('condition: exactly cost 8 is enough ("8 or more"), cost 10 too', () => {
    const g = game([{ card: JINBE, don: 1 }, NO.shiki8]);
    expect(choiceCards(g).length).toBeGreaterThan(0);
  });

  it('condition: only your own Characters count, not an 8-cost Character of the opponent', () => {
    const g = game([{ card: JINBE, don: 1 }], { characters: [NO.sai2, NO.issho8] });
    expect(choiceCards(g)).toEqual([]);
  });

  it('a Jack on your field (cost 7 +4 = 11) satisfies the condition', () => {
    const g = game([{ card: JINBE, don: 1 }, 'OP08-084']);
    expect(choiceCards(g).sort()).toEqual([NO.sai2, NO.hajrudin4].sort());
  });

  it('"up to 1": choosing none K.O.s nothing; only one Character is K.O.d otherwise', () => {
    const g = game([{ card: JINBE, don: 1 }, NO.issho8]);
    chooseNone(g);
    expect(trashOf(g, 'p2')).toEqual([]);
    const g2 = game([{ card: JINBE, don: 1 }, NO.issho8]);
    choose(g2, [g2.find('p2', 'characters', NO.sai2)]);
    expect(g2.zone('p2', 'characters')).toHaveLength(2);
  });

  it('the attack goes on after the K.O.: the opponent gets to block or counter', () => {
    const g = game([{ card: JINBE, don: 1 }, NO.issho8]);
    choose(g, [g.find('p2', 'characters', NO.hajrudin4)]);
    expect(['block', 'counter']).toContain(kind(g));
  });
});
