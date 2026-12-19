/**
 * OP06-053 Jaguar.D.Saul (Character, Blue, cost 2, 3000, Counter +1000, types Giant / Navy).
 *
 * Card text: "[On K.O.] Place up to 1 Character with a cost of 2 or less at the bottom of the
 * owner's deck."
 *
 * Rules: [On K.O.] triggers when this Character is K.O.'d (in battle or by an effect); "Character"
 * without an owner restriction means either player's; "up to 1"; the card goes to the bottom of
 * its owner's deck; cost 2 or less is inclusive.
 * Scenery: OP06-040 Shark Arrows (K.O. up to 2 rested Characters with a cost of 3 or less).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import { charsOf, deckOf, SC, side, theirTurn, trashOf } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const SAUL = 'OP06-053';

/** p2's Hajrudin (6000) attacks the rested Saul (3000), who is K.O.'d. */
function ko(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(SC.luffy, SC.sunny, {
      characters: [{ card: SAUL, rested: true }, SC.c1, SC.c3],
      deck: [SC.c5, SC.c6],
      ...p1,
    }),
    side(SC.croc, SC.c1, { characters: [SC.c4, SC.c2, SC.c3], deck: [SC.c7, SC.c7], ...p2 }),
  );
  attack(g, g.find('p2', 'characters', SC.c4), g.find('p1', 'characters', SAUL));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe("OP06-053 Saul: [On K.O.] place up to 1 Character with cost 2 or less at the bottom of its owner's deck", () => {
  it('Saul is K.O.d in battle and the effect then asks for a target', () => {
    const g = ko();
    expect(trashOf(g)).toEqual([SAUL]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
  });

  it("happy path: an opposing cost-2 Character goes to the bottom of the opponent's deck", () => {
    const g = ko();
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(deckOf(g, 'p2')).toEqual([SC.c7, SC.c7, SC.c2]);
    expect(charsOf(g, 'p2')).toEqual([SC.c3, SC.c4].sort());
  });

  it('own Characters of cost 2 or less qualify and go to the bottom of my deck', () => {
    const g = ko();
    choose(g, [g.find('p1', 'characters', SC.c1)]);
    expect(deckOf(g, 'p1')).toEqual([SC.c5, SC.c6, SC.c1]);
    expect(charsOf(g, 'p1')).toEqual([SC.c3]);
  });

  it('cost 3 Characters (either side) and the cost-4 attacker are not offered', () => {
    const g = ko();
    expect(choiceCards(g)).toEqual([SC.c1, SC.c2].sort());
    chooseNone(g);
  });

  it('"up to 1": choosing none places nothing', () => {
    const g = ko();
    chooseNone(g);
    expect(charsOf(g, 'p1')).toHaveLength(2);
    expect(charsOf(g, 'p2')).toHaveLength(3);
  });

  it('only one Character is placed', () => {
    const g = ko();
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(kind(g)).toBe('main');
    expect(charsOf(g, 'p1')).toHaveLength(2);
  });

  it('a K.O. by an effect also triggers it', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { characters: [{ card: SAUL, rested: true }, SC.c1] }),
      side(SC.croc, SC.c1, {
        hand: ['OP06-040'],
        costArea: { active: 2, rested: 0 },
        characters: [SC.c2],
      }),
    );
    play(g, g.find('p2', 'hand', 'OP06-040'));
    g.act({ type: 'pick', choice: g.find('p1', 'characters', SAUL) });
    // Saul is the only rested target, so Shark Arrows ends by itself; otherwise finish it.
    while (g.decider === 'p2' && g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
    expect(trashOf(g)).toContain(SAUL);
    expect(choiceCards(g)).toEqual([SC.c1, SC.c2].sort());
    chooseNone(g);
  });

  it('Saul is in the trash when the effect resolves, so he is not a candidate', () => {
    const g = ko();
    expect(choiceCards(g)).not.toContain(SAUL);
    chooseNone(g);
  });

  it('with no Character of cost 2 or less left, the effect does nothing', () => {
    const g = ko(
      { characters: [{ card: SAUL, rested: true }, SC.c3] },
      { characters: [SC.c4, SC.c5] },
    );
    expect(kind(g)).toBe('main');
    expect(charsOf(g, 'p2')).toHaveLength(2);
  });
});
