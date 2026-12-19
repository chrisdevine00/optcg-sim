/**
 * OP03-042 Usopp's Pirate Crew (Blue Character, cost 1, 0 power, Counter +1000, {East Blue}).
 * "[On Play] Add up to 1 blue [Usopp] from your trash to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  cardOf,
  choiceCards,
  choose,
  chooseNone,
  choices,
  handIds,
  kind,
  LD,
  mine,
  playCard,
  SC,
  trashIds,
  fillN,
  canFinish,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-042';
const P049 = 'P-049'; // Usopp: Blue, cost 2, 3000, a second blue [Usopp]
const game = (trash: string[], p2Trash: string[] = []) =>
  mine({ hand: [ME], trash }, { trash: p2Trash }, LD.blue, SC.blueFill);

describe("OP03-042 Usopp's Pirate Crew", () => {
  it('[On Play] offers the blue [Usopp] in my trash and adds it to my hand', () => {
    const g = game([SC.usopp]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.usopp]);
    choose(g, choices(g));
    expect(handIds(g)).toEqual([SC.usopp]);
    expect(trashIds(g)).toEqual([]);
    expect(g.find('p1', 'characters', ME)).toBeTruthy();
  });

  it('a [Usopp] that is not blue (green OP02-028) is not offered', () => {
    const g = game([SC.usoppGreen, SC.usopp]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.usopp]);
  });

  it('with only a green [Usopp] in the trash nothing can be added', () => {
    const g = game([SC.usoppGreen]);
    playCard(g, ME);
    if (kind(g) === 'choose') expect(choices(g)).toEqual([]);
    expect(handIds(g)).toEqual([]);
    expect(trashIds(g)).toEqual([SC.usoppGreen]);
  });

  it('a blue card that is not named [Usopp] (Mohji) is not offered', () => {
    const g = game([SC.blueFill, SC.usopp]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.usopp]);
  });

  it('"up to 1": with two blue [Usopp] in the trash only one is added', () => {
    const g = game([SC.usopp, P049]);
    playCard(g, ME);
    expect(choiceCards(g).sort()).toEqual([P049, SC.usopp].sort());
    choose(g, [choices(g)[0]!]);
    expect(handIds(g)).toHaveLength(1);
    expect(trashIds(g)).toHaveLength(1);
  });

  it('"up to": the player may add nothing', () => {
    const g = game([SC.usopp]);
    playCard(g, ME);
    expect(canFinish(g)).toBe(true);
    chooseNone(g);
    expect(handIds(g)).toEqual([]);
    expect(trashIds(g)).toEqual([SC.usopp]);
  });

  it("only my own trash is searched: the opponent's [Usopp] is not offered", () => {
    const g = game([], [SC.usopp]);
    playCard(g, ME);
    if (kind(g) === 'choose') expect(choices(g)).toEqual([]);
    expect(handIds(g)).toEqual([]);
  });

  it('it adds from the trash, not the deck: a [Usopp] on top of my deck stays there', () => {
    const g = mine({ hand: [ME], trash: [], deck: [SC.usopp, ...fillN(SC.blueFill, 14)] });
    playCard(g, ME);
    if (kind(g) === 'choose') expect(choices(g)).toEqual([]);
    expect(handIds(g)).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
  });

  it('the [On Play] effect does not name itself: another Pirate Crew in the trash is not offered', () => {
    const g = game([ME, SC.usopp]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.usopp]);
    expect(cardOf(g, choices(g)[0]!)).toBe(SC.usopp);
  });
});
