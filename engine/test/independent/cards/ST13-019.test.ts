/**
 * ST13-019 The Three Brothers' Bond (Event, cost 1).
 * "[Main] Look at 5 cards from the top of your deck; reveal up to 1 [Sabo], [Portgas.D.Ace], or
 * [Monkey.D.Luffy] with a cost of 5 or less and add it to your hand. Then, place the rest at the
 * bottom of your deck in any order."
 * "[Trigger] Activate this card's [Main] effect."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activeDon,
  at,
  atMain,
  deck,
  hand,
  kind,
  playFromHand,
  pos,
  theyAttack,
  trash,
  VN,
} from './helpers-st37-38.ts';
import { orderFirst, pickWanted, lifeOf } from './helpers-st10-14-ind-g3.ts';

const ME = 'ST13-019';
const SAI = 'OP01-012'; // not one of the three names, cost 2
const SABO2 = 'ST13-007'; // Sabo cost 2
const ACE5 = 'ST22-010'; // Ace cost 5
const HAJ = 'OP01-018'; // not one of the names
const LUFFY4 = 'P-022'; // Luffy cost 4
const KING = 'OP02-006';
const MARCO = 'OP01-023';
const SABO6 = 'OP05-007'; // Sabo cost 6
const LUFFY6 = 'OP02-062'; // Luffy cost 6
const ACE6 = 'OP13-119'; // Ace cost 6

/** Play the Event from hand (cost 1), stopping at its [Main] decision. */
function run(deckList: string[]) {
  const g = pos({ hand: [ME], deck: deckList });
  playFromHand(g, ME);
  return g;
}

describe("ST13-019 The Three Brothers' Bond", () => {
  it('offers only a [Sabo], [Portgas.D.Ace] or [Monkey.D.Luffy] with cost 5 or less among the top 5', () => {
    const g = run([SAI, SABO2, ACE5, HAJ, LUFFY4, KING, MARCO]);
    expect(kind(g)).toBe('choose');
    const seen = pickWanted(g, []);
    expect(seen[0]).toEqual([SABO2, ACE5, LUFFY4].sort());
  });

  it('cost 6 versions of Sabo, Ace and Luffy are not offered', () => {
    const g = run([SABO6, LUFFY6, ACE6, SAI, HAJ, KING, MARCO]);
    const seen = pickWanted(g, []);
    expect(seen.flat()).toEqual([]);
  });

  it('adds the chosen card to the hand (cost exactly 5 is allowed)', () => {
    const g = run([SAI, SABO2, ACE5, HAJ, LUFFY4, KING, MARCO]);
    pickWanted(g, [ACE5]);
    expect(hand(g)).toContain(ACE5);
    expect(hand(g)).toEqual([ACE5]);
  });

  it('"up to 1": at most one card is added even with three matches', () => {
    const g = run([SAI, SABO2, ACE5, HAJ, LUFFY4, KING, MARCO]);
    pickWanted(g, [SABO2, ACE5, LUFFY4]);
    expect(hand(g).filter((c) => [SABO2, ACE5, LUFFY4].includes(c))).toHaveLength(1);
  });

  it('"up to 1": may take nothing; all 5 cards go to the bottom', () => {
    const g = run([SAI, SABO2, ACE5, HAJ, LUFFY4, KING, MARCO]);
    pickWanted(g, []);
    orderFirst(g, [SAI, SABO2, ACE5, HAJ, LUFFY4]);
    expect(hand(g).filter((c) => [SABO2, ACE5, LUFFY4].includes(c))).toHaveLength(0);
    expect(deck(g)).toEqual([KING, MARCO, SAI, SABO2, ACE5, HAJ, LUFFY4]);
  });

  it('only the top 5 are looked at: a match in 6th place is not offered', () => {
    const g = run([SAI, HAJ, KING, MARCO, SAI, ACE5, LUFFY4]);
    const seen = pickWanted(g, []);
    expect(seen.flat()).toEqual([]);
  });

  it('the rest go to the bottom of the deck, below the unseen cards, in the order chosen', () => {
    const g = run([SAI, SABO2, ACE5, HAJ, LUFFY4, KING, MARCO]);
    pickWanted(g, [SABO2]);
    orderFirst(g, [LUFFY4, HAJ, ACE5, SAI]);
    expect(deck(g)).toEqual([KING, MARCO, LUFFY4, HAJ, ACE5, SAI]);
    expect(hand(g)).toContain(SABO2);
  });

  it('"in any order": the reverse order is reachable too', () => {
    const g = run([SAI, SABO2, ACE5, HAJ, LUFFY4, KING, MARCO]);
    pickWanted(g, [LUFFY4]);
    orderFirst(g, [SAI, SABO2, ACE5, HAJ]);
    expect(deck(g)).toEqual([KING, MARCO, SAI, SABO2, ACE5, HAJ]);
  });

  it('no match in the top 5: nothing is added and the 5 cards still go to the bottom', () => {
    const g = run([SAI, HAJ, KING, MARCO, SABO6, LUFFY4, ACE5]);
    const seen = pickWanted(g, []);
    orderFirst(g, [SAI, HAJ, KING, MARCO, SABO6]);
    expect(seen.flat()).toEqual([]);
    expect(deck(g).slice(0, 2)).toEqual([LUFFY4, ACE5]);
    expect(deck(g)).toHaveLength(7);
  });

  it('is an Event: it goes to the trash after use and costs 1 DON!!', () => {
    const g = run([SAI, HAJ, KING, MARCO, SABO6, LUFFY4, ACE5]);
    pickWanted(g, []);
    orderFirst(g, [SAI, HAJ, KING, MARCO, SABO6]);
    expect(trash(g)).toEqual([ME]);
    expect(activeDon(g, 'p1')).toBe(9);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('[Trigger]: when it is the Life card taken by an attack, activating it resolves the [Main] effect', () => {
    const g = pos(
      { life: [ME, VN.mohji], deck: [SAI, SABO2, ACE5, HAJ, LUFFY4, KING, MARCO] },
      { characters: [VN.c5] },
      'p2',
    );
    theyAttack(g, at(g, 'p2', 'characters', VN.c5), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    pickWanted(g, [ACE5]);
    orderFirst(g, [SAI, SABO2, HAJ, LUFFY4]);
    expect(hand(g)).toContain(ACE5);
    expect(trash(g)).toEqual([ME]);
    expect(lifeOf(g)).toHaveLength(1);
  });

  it('[Trigger]: declining it adds the card to the hand and searches nothing', () => {
    const g = pos(
      { life: [ME, VN.mohji], deck: [SAI, SABO2, ACE5, HAJ, LUFFY4, KING, MARCO] },
      { characters: [VN.c5] },
      'p2',
    );
    theyAttack(g, at(g, 'p2', 'characters', VN.c5), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([ME]);
    expect(deck(g)).toHaveLength(7);
    expect(atMain(g, 'p2')).toBe(true);
  });
});
