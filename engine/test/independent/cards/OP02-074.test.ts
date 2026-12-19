/**
 * OP02-074 Saldeath (Purple Character, cost 1, 2000, Counter 1000, type Impel Down).
 *
 * Card text: "Your [Blugori] gains [Blocker]. (After your opponent declares an attack, you may rest this
 * card to make it the new target of the attack.)"
 *
 * Rules: a continuous effect on your cards named exactly [Blugori] on the field; it lasts while
 * Saldeath is on the field. The opponent's Blugori is not "your" Blugori.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, play } from '../helpers.ts';
import { choose, myTurn, RED, side, sortedIds, theirTurn, VAN } from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

const S = 'OP02-074';
const PURPLE = 'ST05-007';

function defend(p1: Partial<PlayerSpec>, p2: Partial<PlayerSpec> = {}) {
  return theirTurn(
    side(SC.crocLeader, PURPLE, p1),
    side(SC.luffy, RED, { characters: [VAN.hajrudin], ...p2 }),
  );
}
const hit = (g: ReturnType<typeof defend>) =>
  attack(g, g.find('p2', 'characters', VAN.hajrudin), g.leader('p1'));

describe('OP02-074 Saldeath: your [Blugori] gains [Blocker]', () => {
  it('a Blugori gains [Blocker] while Saldeath is on the field', () => {
    const g = defend({ characters: [S, SC.blugori] });
    expect(g.card(g.find('p1', 'characters', SC.blugori)).keywords).toContain('Blocker');
  });

  it('the Blugori can then block an attack on the Leader', () => {
    const g = defend({ characters: [S, SC.blugori] });
    const b = g.find('p1', 'characters', SC.blugori);
    hit(g);
    expect(blockers(g)).toEqual([b]);
    act(g, { type: 'block', blocker: b });
    expect(g.card(b).rested).toBe(true);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('without Saldeath a Blugori has no [Blocker]', () => {
    const g = defend({ characters: [SC.blugori] });
    expect(g.card(g.find('p1', 'characters', SC.blugori)).keywords).not.toContain('Blocker');
    hit(g);
    expect(blockers(g)).toEqual([]);
  });

  it('every Blugori of yours gains it', () => {
    const g = defend({ characters: [S, SC.blugori, SC.blugori] });
    hit(g);
    expect(blockers(g)).toHaveLength(2);
  });

  it('other Characters do not gain [Blocker]', () => {
    const g = defend({ characters: [S, VAN.marco] });
    expect(g.card(g.find('p1', 'characters', VAN.marco)).keywords).not.toContain('Blocker');
    hit(g);
    expect(blockers(g)).toEqual([]);
  });

  it('Saldeath itself does not gain [Blocker]', () => {
    const g = defend({ characters: [S, SC.blugori] });
    expect(g.card(g.find('p1', 'characters', S)).keywords).not.toContain('Blocker');
  });

  it('the opponent’s Blugori does not gain [Blocker]', () => {
    const g = myTurn(
      side(SC.crocLeader, PURPLE, { characters: [S] }),
      side(SC.luffy, RED, { characters: [SC.blugori] }),
    );
    expect(g.card(g.find('p2', 'characters', SC.blugori)).keywords).not.toContain('Blocker');
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(blockers(g)).toEqual([]);
  });

  it('a rested Saldeath still grants it (a continuous effect)', () => {
    const g = defend({ characters: [{ card: S, rested: true }, SC.blugori] });
    expect(g.card(g.find('p1', 'characters', SC.blugori)).keywords).toContain('Blocker');
  });

  it('the grant ends when Saldeath leaves the field', () => {
    const g = myTurn(
      side(SC.crocLeader, PURPLE, {
        hand: [SC.brickFist],
        costArea: { active: 2, rested: 0 },
        characters: [S, SC.blugori],
      }),
      side(SC.luffy, RED),
    );
    const b = g.find('p1', 'characters', SC.blugori);
    expect(g.card(b).keywords).toContain('Blocker');
    play(g, g.find('p1', 'hand', SC.brickFist));
    choose(g, [g.find('p1', 'characters', S)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([SC.blugori]);
    expect(g.card(b).keywords).not.toContain('Blocker');
  });
});
