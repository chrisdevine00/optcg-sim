/**
 * OP06-080 Gecko Moria (Leader, Black, 5000, 5 Life, {The Seven Warlords of the Sea}/{Thriller Bark
 * Pirates}).
 *
 * Card text: "[DON!! x1] [When Attacking] 2 (You may rest the specified number of DON!! cards in your
 * cost area.) You may trash 1 card from your hand: Trash 2 cards from the top of your deck and play
 * up to 1 "Thriller Bark Pirates" type Character card with a cost of 4 or less from your trash."
 *
 * Rules: [DON!! x1] needs at least 1 DON!! given to the Leader; the costs (rest 2 DON!!, trash 1)
 * are paid together or not at all; the trash cards come first, so the 2 trashed deck cards (and the
 * card trashed as a cost) are candidates. Q&A (OP06-080): a Lola trashed from hand as the cost can
 * then be played.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  chars,
  choiceCards,
  deck,
  donOf,
  drive,
  hand,
  kind,
  noDefence,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const LEADER = 'OP06-080';
const LOLA = 'OP06-094'; // {Thriller Bark Pirates}, cost 4, 6000, vanilla
const MORIA2 = 'OP02-054'; // {Thriller Bark Pirates}, cost 4, 6000, vanilla (Blue)
const OARS = 'OP14-101'; // {Thriller Bark Pirates}, cost 8, 10000, vanilla
const NAVY = 'OP02-097'; // Black {Navy}, cost 1, vanilla
const FILL = 'OP02-060';

function game(
  o: { don?: number; hand?: string[]; trash?: string[]; deck?: string[]; active?: number } = {},
) {
  return start({
    p1: {
      leader: { card: LEADER, don: o.don ?? 1 },
      hand: o.hand ?? [V.c1, V.c2],
      trash: o.trash ?? [],
      deck: o.deck ?? [FILL, FILL, FILL, FILL, FILL],
    },
    mineDon: { active: o.active ?? 5, rested: 0 },
  });
}

function swing(g: ReturnType<typeof game>) {
  attack(g, g.leader('p1'), g.leader('p2'));
}

describe('OP06-080 Gecko Moria (Leader): [DON!! x1] [When Attacking] rest 2 DON!!, trash 1: trash 2 from deck, play a Thriller Bark Pirates Character (cost 4 or less)', () => {
  it('pays the costs, trashes the top 2 cards of the deck and plays a TBP Character from the trash', () => {
    const g = game({ trash: [LOLA] });
    swing(g);
    drive(g, { cost: [V.c1], targets: [LOLA] });
    expect(chars(g)).toEqual([LOLA]);
    expect(hand(g)).toEqual([V.c2]);
    expect(trash(g).sort()).toEqual([V.c1, FILL, FILL].sort());
    expect(deck(g)).toHaveLength(3);
    expect(donOf(g, 'p1').rested).toBe(2);
  });

  it('without a DON!! on the Leader ([DON!! x1] unmet) the effect does not activate', () => {
    const g = game({ don: 0, trash: [LOLA] });
    swing(g);
    expect(kind(g)).toBe('block');
    noDefence(g);
    expect(chars(g)).toEqual([]);
    expect(deck(g)).toHaveLength(5);
  });

  it('Q&A: a Lola trashed from hand as the cost can be played from the trash', () => {
    const g = game({ hand: [LOLA, V.c1] });
    swing(g);
    drive(g, { cost: [LOLA], targets: [LOLA] });
    expect(chars(g)).toEqual([LOLA]);
    expect(hand(g)).toEqual([V.c1]);
  });

  it('a TBP Character among the 2 cards trashed from the deck can be played', () => {
    const g = game({ deck: [LOLA, FILL, FILL, FILL] });
    swing(g);
    drive(g, { cost: [V.c1], targets: [LOLA] });
    expect(chars(g)).toEqual([LOLA]);
  });

  it('only cost 4 or less TBP Characters: Oars (cost 8) and a non-TBP Character are not offered', () => {
    const g = game({ trash: [OARS, NAVY, LOLA, MORIA2] });
    swing(g);
    drive(g, { cost: [V.c1], stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g).sort()).toEqual([LOLA, MORIA2].sort());
  });

  it('"up to 1": only 1 Character is played even with two eligible', () => {
    const g = game({ trash: [LOLA, MORIA2] });
    swing(g);
    drive(g, { cost: [V.c1], targets: [LOLA, MORIA2] });
    expect(chars(g)).toHaveLength(1);
  });

  it('"up to 1": may play nothing, but the 2 deck cards are still trashed', () => {
    const g = game({ trash: [LOLA] });
    swing(g);
    drive(g, { cost: [V.c1], targets: [] });
    expect(chars(g)).toEqual([]);
    expect(deck(g)).toHaveLength(3);
  });

  it('declining the costs: no DON!! rested, no card trashed, deck untouched', () => {
    const g = game({ trash: [LOLA] });
    swing(g);
    drive(g, { accept: false });
    expect(donOf(g, 'p1').rested).toBe(0);
    expect(hand(g)).toEqual([V.c1, V.c2].sort());
    expect(deck(g)).toHaveLength(5);
  });

  it('with fewer than 2 active DON!! the "rest 2" cost cannot be paid', () => {
    const g = game({ trash: [LOLA], active: 1 });
    swing(g);
    drive(g, { cost: [V.c1], targets: [LOLA] });
    expect(chars(g)).toEqual([]);
    expect(deck(g)).toHaveLength(5);
  });
});
