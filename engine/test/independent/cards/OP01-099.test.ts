/**
 * OP01-099 Kurozumi Semimaru (Purple Character, cost 2, 3000, Counter +1000, {Land of Wano}/{Kurozumi Clan}).
 * "Kurozumi Clan type Characters other than your [Kurozumi Semimaru] cannot be K.O.'d in battle."
 * Scenery: OP01-100 Kurozumi Higurashi (Purple, cost 2, 3000, {Kurozumi Clan}, [Blocker]).
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  act,
  chars,
  finishBattle,
  mine,
  SC,
  theirs,
  theyAttack,
  trash,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-099';
const HIGURASHI = 'OP01-100';

/** p2 swings `attacker` at p1's Leader; p1 blocks with `blocker`. */
function blockWith(g: ReturnType<typeof theirs>, attacker: string, blocker: string, nth = 0) {
  theyAttack(g, attacker);
  act(g, { type: 'block', blocker: g.find('p1', 'characters', blocker, nth) });
  finishBattle(g);
}

describe('OP01-099 Kurozumi Semimaru', () => {
  it('another Kurozumi Clan Character is not K.O.’d when it loses a battle', () => {
    const g = theirs({ characters: [U, HIGURASHI] }, { characters: [SC.marco] });
    blockWith(g, SC.marco, HIGURASHI);
    expect(chars(g, 'p1').sort()).toEqual([HIGURASHI, U].sort());
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('without Semimaru the same Kurozumi Clan Character is K.O.’d (control)', () => {
    const g = theirs({ characters: [HIGURASHI] }, { characters: [SC.marco] });
    blockWith(g, SC.marco, HIGURASHI);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([HIGURASHI]);
  });

  it('Semimaru himself can be K.O.’d in battle (the protection excludes your [Kurozumi Semimaru])', () => {
    const g = theirs({ characters: [{ card: U, rested: true }] }, { characters: [SC.marco] });
    theyAttack(g, SC.marco, g.find('p1', 'characters', U));
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('a second Semimaru is not protected by the first (both are named [Kurozumi Semimaru])', () => {
    const g = theirs({ characters: [U, { card: U, rested: true }] }, { characters: [SC.marco] });
    const rested = g.zone('p1', 'characters').find((c) => c.rested)!.instance;
    theyAttack(g, SC.marco, rested);
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('a Character without the Kurozumi Clan type is still K.O.’d in battle', () => {
    const g = theirs(
      { characters: [U, { card: SC.gordon, rested: true }] },
      { characters: [SC.marco] },
    );
    theyAttack(g, SC.marco, g.find('p1', 'characters', SC.gordon));
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('a rested Kurozumi Clan Character that is attacked survives', () => {
    const g = theirs(
      { characters: [U, { card: HIGURASHI, rested: true }] },
      { characters: [SC.thatch] },
    );
    theyAttack(g, SC.thatch, g.find('p1', 'characters', HIGURASHI));
    finishBattle(g);
    expect(chars(g, 'p1').sort()).toEqual([HIGURASHI, U].sort());
  });

  it('it only stops K.O. in battle: an opponent\u2019s K.O. effect still removes the Character', () => {
    // OP09-077 Gum-Gum Lightning (Purple Event): DON!! -2, K.O. up to 1 Character with 6000 power or less.
    const g = theirs(
      { characters: [U, HIGURASHI] },
      {
        leader: 'ST04-001',
        hand: ['OP09-077'],
        costArea: { active: 10, rested: 0 },
        characters: [SC.sunny],
      },
    );
    lightning(g, g.find('p1', 'characters', HIGURASHI));
    expect(chars(g, 'p1')).toEqual([U]);
    expect(trash(g, 'p1')).toEqual([HIGURASHI]);
  });

  it('Kurozumi Clan Characters that attack are not K.O.’d either (the attacker survives a bad attack)', () => {
    const g = mine(
      { characters: [U, HIGURASHI] },
      { characters: [{ card: SC.thatch, rested: true }] },
    );
    const thatch = g.find('p2', 'characters', SC.thatch);
    act(g, { type: 'attack', attacker: g.find('p1', 'characters', HIGURASHI), target: thatch });
    finishBattle(g);
    expect(chars(g, 'p1').sort()).toEqual([HIGURASHI, U].sort());
    expect(chars(g, 'p2')).toEqual([SC.thatch]);
  });

  it("the opponent's Kurozumi Clan Characters are protected by your Semimaru (the text names no owner)", () => {
    const g = mine(
      { characters: [U, SC.marco] },
      { characters: [{ card: HIGURASHI, rested: true }] },
    );
    act(g, {
      type: 'attack',
      attacker: g.find('p1', 'characters', SC.marco),
      target: g.find('p2', 'characters', HIGURASHI),
    });
    finishBattle(g);
    expect(chars(g, 'p2')).toEqual([HIGURASHI]);
  });
});
