/**
 * OP06-032 Hammond (Character, Green, cost 2, 2000, Counter +1000, types Fish-Man / New Fish-Man Pirates).
 *
 * Card text: "[Blocker] (After your opponent declares an attack, you may rest this card to make it
 * the new target of the attack.)"
 *
 * Rules: CR 10-1-4 [Blocker]: rest this card to change the attack target to it, in the Block Step.
 * A rested Character cannot block. The blocker is then battled: a Character is K.O.'d if the
 * attacker's power is equal or higher (CR 7-1-4).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passBlock, passCounter } from '../helpers.ts';
import { kind } from './kit.ts';
import { charsOf, SC, side, theirTurn, trashOf } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const HAMMOND = 'OP06-032';

function game(
  p1: Partial<PlayerSpec> = {},
  attackerCard: string = SC.c2,
  p2: Partial<PlayerSpec> = {},
) {
  return theirTurn(
    side(SC.luffy, SC.sunny, { characters: [HAMMOND], ...p1 }),
    side(SC.croc, SC.c1, { characters: [attackerCard], ...p2 }),
  );
}

describe('OP06-032 Hammond: [Blocker]', () => {
  it('stats: cost 2, 2000 power', () => {
    const g = game();
    const c = g.card(g.find('p1', 'characters', HAMMOND));
    expect(c.power).toBe(2000);
  });

  it('is offered as a blocker when the Leader is attacked', () => {
    const g = game();
    attack(g, g.find('p2', 'characters', SC.c2), g.leader('p1'));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p1', 'characters', HAMMOND)]);
  });

  it('blocking makes Hammond the target: the Leader takes no damage', () => {
    const g = game();
    attack(g, g.find('p2', 'characters', SC.c2), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', HAMMOND) });
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('Hammond is rested by blocking', () => {
    const g = game();
    attack(g, g.find('p2', 'characters', SC.c2), g.leader('p1'));
    const h = g.find('p1', 'characters', HAMMOND);
    expect(g.card(h).rested).toBe(false);
    act(g, { type: 'block', blocker: h });
    expect(g.card(h).rested).toBe(true);
  });

  it('a 4000 attacker K.O.s the 2000 Hammond that blocked', () => {
    const g = game();
    attack(g, g.find('p2', 'characters', SC.c2), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', HAMMOND) });
    act(g, { type: 'endCounter' });
    expect(trashOf(g)).toEqual([HAMMOND]);
    expect(charsOf(g)).toEqual([]);
  });

  it('a Counter on Hammond (+2000 = 4000 vs a 3000 attacker) lets it survive the block', () => {
    const g = game({ hand: ['OP06-044'] }, SC.c1);
    attack(g, g.find('p2', 'characters', SC.c1), g.leader('p1'));
    const h = g.find('p1', 'characters', HAMMOND);
    act(g, { type: 'block', blocker: h });
    act(g, { type: 'counter', card: g.find('p1', 'hand', 'OP06-044'), target: h });
    act(g, { type: 'endCounter' });
    expect(charsOf(g)).toEqual([HAMMOND]);
  });

  it('a rested Hammond cannot block', () => {
    const g = game({ characters: [{ card: HAMMOND, rested: true }] });
    attack(g, g.find('p2', 'characters', SC.c2), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
    passBlock(g);
  });

  it('may decline to block: the Leader is hit and Hammond stays active', () => {
    const g = game({}, SC.c4);
    attack(g, g.find('p2', 'characters', SC.c4), g.leader('p1'));
    passBlock(g);
    passCounter(g);
    expect(g.card(g.find('p1', 'characters', HAMMOND)).rested).toBe(false);
    expect(g.life('p1')).toBe(3);
  });

  it("can also block an attack on another of its owner's Characters", () => {
    const g = game({ characters: [HAMMOND, { card: SC.c1, rested: true }] });
    attack(g, g.find('p2', 'characters', SC.c2), g.find('p1', 'characters', SC.c1));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', HAMMOND)]);
  });
});
