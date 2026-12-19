/**
 * OP07-114 He Possesses the World's Most Brilliant Mind (Event, Yellow, cost 1, types Scientist /
 * Egghead).
 *
 * Card text (cards/data):
 *   "[Main] Look at 5 cards from the top of your deck; reveal up to 1 [Egghead] type card other than
 *    [He Possesses the World's Most Brilliant Mind] and add it to your hand. Then, place the rest at
 *    the bottom of your deck in any order."
 *   "[Trigger] Draw 1 card."
 *
 * Rules: "up to 1" allows 0 (CR 8-4-4-1); the chosen card is revealed; the Event goes to the trash
 * after it resolves (CR 7-1-3-1-2); a [Trigger] costs nothing (RL-25).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, passBlock, play } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  hasEvent,
  kind,
  LEAD,
  RED,
  settleYes,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import { C, LD, mine, orderBy } from './helpers-op07-ind-g4.ts';

const TOP5 = [VAN.sai, C.lilith, C.brilliant, VAN.marco, C.franky];

function game(top: string[] = TOP5) {
  return mine({
    hand: [C.brilliant],
    costArea: { active: 1, rested: 0 },
    deck: [...top, ...fill(VAN.sunny, 10)],
  });
}

describe('OP07-114 Brilliant Mind: [Main] look at 5, add an {Egghead} card, rest to the bottom', () => {
  it('happy path: the chosen {Egghead} card goes to hand, the other 4 to the bottom; the Event is trashed', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.brilliant));
    choose(g, [g.find('p1', 'deck', C.franky)]);
    orderBy(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.franky]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-4)
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.sai, C.lilith, C.brilliant, VAN.marco].sort());
    expect(g.zone('p1', 'deck')).toHaveLength(14);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.brilliant]);
  });

  it('offers {Egghead} cards except a card named like this Event; [Lilith] is allowed here', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.brilliant));
    expect(choiceCards(g).sort()).toEqual([C.franky, C.lilith].sort());
  });

  it('"up to 1": taking none puts all 5 cards at the bottom', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.brilliant));
    chooseNone(g);
    orderBy(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-5)
        .map((c) => c.card)
        .sort(),
    ).toEqual([...TOP5].sort());
  });

  it('the chosen card is revealed', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.brilliant));
    choose(g, [g.find('p1', 'deck', C.franky)]);
    orderBy(g);
    expect(hasEvent(g, 'CardRevealed')).toBe(true);
  });

  it('"in any order": the order picked is the order at the bottom', () => {
    const g = game([C.franky, VAN.sai, VAN.marco, VAN.hajrudin, VAN.kingdew]);
    play(g, g.find('p1', 'hand', C.brilliant));
    choose(g, [g.find('p1', 'deck', C.franky)]);
    orderBy(g, ['Kingdew', 'Hajrudin', 'Marco', 'Sai']);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-4)
        .map((c) => c.card),
    ).toEqual([VAN.kingdew, VAN.hajrudin, VAN.marco, VAN.sai]);
  });

  it('no {Egghead} card in the top 5: all 5 go to the bottom and nothing is added', () => {
    const g = game([VAN.sai, VAN.marco, VAN.hajrudin, VAN.kingdew, VAN.thatch]);
    play(g, g.find('p1', 'hand', C.brilliant));
    if (kind(g) === 'choose') chooseNone(g);
    orderBy(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-5)
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.sai, VAN.marco, VAN.hajrudin, VAN.kingdew, VAN.thatch].sort());
  });

  it('only the top 5 are looked at (an {Egghead} card in position 6 is not offered)', () => {
    const g = mine({
      hand: [C.brilliant],
      costArea: { active: 1, rested: 0 },
      deck: [
        VAN.sai,
        VAN.marco,
        VAN.hajrudin,
        VAN.kingdew,
        VAN.thatch,
        C.franky,
        ...fill(VAN.sunny, 8),
      ],
    });
    play(g, g.find('p1', 'hand', C.brilliant));
    expect(choiceCards(g)).not.toContain(C.franky);
  });
});

describe('OP07-114 Brilliant Mind: [Trigger] draw 1 card', () => {
  function trig(leader: string) {
    const g = theirTurn(
      side(leader, VAN.mohji, {
        life: [C.brilliant, ...fill(VAN.mohji, 2)],
        deck: [VAN.hajrudin, ...fill(VAN.sunny, 10)],
      }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('activating draws 1 card; the Event is trashed', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([VAN.hajrudin]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.brilliant]);
  });

  it('it needs no Leader condition (a non-Egghead Leader draws too)', () => {
    const g = trig(LD.lucci);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('declining adds the Event to hand with no draw', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.brilliant]);
  });
});
