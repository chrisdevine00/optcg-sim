/**
 * OP07-020 Aladine (Character, Green, cost 5, 6000, no Counter, The Sun Pirates / Merfolk).
 *
 * Card text (cards/data):
 *   "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 *    target of the attack.) [On K.O.] If your Leader has the [Fish-Man] type, play up to 1 [Fish-Man]
 *    or [Merfolk] type Character card with a cost of 3 or less from your hand."
 *
 * Rules relied on: CR 10-1-4-1 [Blocker]; [On K.O.] fires when this card is K.O.'d (CR 10-2-?),
 * including in battle; "has the [X] type" is an exact type match (CR 2-4-3); "up to 1" may be none;
 * a Character played by an effect is played active.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passBlock, passCounter } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  LD,
  kind,
  LEAD,
  RED,
  SC,
  settleYes,
  side,
  sortedIds,
  theirTurn,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-020';

/** The opponent's 7000 Character attacks my rested Aladine (6000), who is K.O.'d. */
function koGame(leader: string, hand: string[]) {
  const g = theirTurn(
    side(leader, RED, { hand, characters: [{ card: ME, rested: true }] }),
    side(LEAD.luffy, RED, { characters: [SC.c5p7] }),
  );
  attack(g, g.find('p2', 'characters', SC.c5p7), g.find('p1', 'characters', ME));
  passBlock(g);
  passCounter(g);
  return g;
}

describe('OP07-020 Aladine: [On K.O.] with a Fish-Man Leader, play a Fish-Man / Merfolk cost ≤3 from hand', () => {
  it('happy path: Aladine is K.O.’d and a [Fish-Man] cost-2 Character is played from hand', () => {
    const g = koGame(LD.jinbeFish, [SC.fishC2]);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', SC.fishC2)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([SC.fishC2]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('candidates: Fish-Man and Merfolk Characters with cost ≤3 (cost 3 included); not cost 5, 6, or other types', () => {
    const g = koGame(LD.jinbeFish, [
      SC.fishC2,
      SC.merfolkC3,
      SC.fishC5,
      SC.fishC6,
      SC.c2p4,
      SC.fishC3,
    ]);
    expect(choiceCards(g)).toEqual([SC.fishC2, SC.merfolkC3, SC.fishC3].sort());
  });

  it('a [Merfolk] Character (cost 3) can be played', () => {
    const g = koGame(LD.jinbeFish, [SC.merfolkC3]);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', SC.merfolkC3)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'characters')).toEqual([SC.merfolkC3]);
  });

  it('"up to 1": only one card is played even if two qualify', () => {
    const g = koGame(LD.jinbeFish, [SC.fishC2, SC.merfolkC3]);
    choose(g, [g.find('p1', 'hand', SC.fishC2)]);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('"up to 1": may play nothing', () => {
    const g = koGame(LD.jinbeFish, [SC.fishC2]);
    chooseNone(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.fishC2]);
  });

  it('the condition checks the Leader’s type: a non-Fish-Man Leader plays nothing', () => {
    const g = koGame(LD.luffy, [SC.fishC2]);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.fishC2]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });

  it('a [Merfolk] Leader (OP11-022) does not satisfy "[Fish-Man] type" (it has Merfolk, not Fish-Man)', () => {
    const g = koGame(LD.merfolk, [SC.fishC2]);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('the cost of the played card is not paid (no DON!! needed)', () => {
    const g = theirTurn(
      side(LD.jinbeFish, RED, {
        hand: [SC.fishC2],
        costArea: { active: 0, rested: 0 },
        characters: [{ card: ME, rested: true }],
      }),
      side(LEAD.luffy, RED, { characters: [SC.c5p7] }),
    );
    attack(g, g.find('p2', 'characters', SC.c5p7), g.find('p1', 'characters', ME));
    passBlock(g);
    passCounter(g);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', SC.fishC2)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'characters')).toEqual([SC.fishC2]);
  });

  it('[On K.O.] needs a K.O.: when Aladine is not K.O.’d nothing is played from hand', () => {
    const g = theirTurn(
      side(LD.jinbeFish, RED, { hand: [SC.fishC2], characters: [ME] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    passCounter(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([ME]);
    expect(sortedIds(g, 'p1', 'hand')).toContain(SC.fishC2);
  });
});

describe('OP07-020 Aladine: [Blocker]', () => {
  it('CR 10-1-4-1: blocks, is K.O.’d by a 7000 attacker, and then [On K.O.] triggers', () => {
    const g = theirTurn(
      side(LD.jinbeFish, RED, { hand: [SC.fishC2], characters: [ME] }),
      side(LEAD.luffy, RED, { characters: [SC.c5p7] }),
    );
    const al = g.find('p1', 'characters', ME);
    expect(g.card(al).keywords).toContain('Blocker');
    attack(g, g.find('p2', 'characters', SC.c5p7), g.leader('p1'));
    expect(blockers(g)).toEqual([al]);
    act(g, { type: 'block', blocker: al });
    passCounter(g);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', SC.fishC2)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'characters')).toEqual([SC.fishC2]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });
});
