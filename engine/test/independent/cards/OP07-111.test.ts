/**
 * OP07-111 Lilith (Character, Yellow, cost 3, 5000, no Counter, types Scientist / Egghead).
 *
 * Card text (cards/data):
 *   "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 [Egghead] type card other
 *    than [Lilith] and add it to your hand. Then, place the rest at the bottom of your deck in any
 *    order."
 *   "[Trigger] If your Leader is [Vegapunk], play this card."
 *
 * Rules: "up to 1" allows 0 (CR 8-4-4-1); the chosen card is revealed (Q30) and the rest go to the
 * bottom in the order the player picks. A [Trigger] with an unmet condition does nothing and the
 * card is trashed (RL-25).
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

const TOP5 = [VAN.sai, C.franky, C.lilith, VAN.marco, C.brilliant];

function game(top: string[] = TOP5) {
  return mine({
    hand: [C.lilith],
    costArea: { active: 3, rested: 0 },
    deck: [...top, ...fill(VAN.sunny, 10)],
  });
}

describe('OP07-111 Lilith: [On Play] look at 5, add an {Egghead} card other than Lilith, rest to the bottom', () => {
  it('happy path: the chosen {Egghead} card goes to hand, the other 4 go to the bottom of the deck', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.lilith));
    choose(g, [g.find('p1', 'deck', C.franky)]);
    orderBy(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.franky]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(14);
    expect(deck.slice(-4).sort()).toEqual([VAN.sai, C.lilith, VAN.marco, C.brilliant].sort());
    expect(deck.slice(0, 10)).toEqual(fill(VAN.sunny, 10));
  });

  it('only {Egghead} cards other than [Lilith] are offered: a non-Egghead and another Lilith are not', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.lilith));
    expect(choiceCards(g).sort()).toEqual([C.brilliant, C.franky].sort());
  });

  it('an {Egghead} Event card (not only a Character) can be taken', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.lilith));
    choose(g, [g.find('p1', 'deck', C.brilliant)]);
    orderBy(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.brilliant]);
  });

  it('Q30: the card added to hand is revealed', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.lilith));
    choose(g, [g.find('p1', 'deck', C.franky)]);
    orderBy(g);
    expect(hasEvent(g, 'CardRevealed')).toBe(true);
  });

  it('"up to 1": taking none puts all 5 cards at the bottom', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.lilith));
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

  it('"in any order": the chosen order puts the first-named card highest of the placed cards', () => {
    const g = game([C.franky, VAN.sai, VAN.marco, VAN.hajrudin, VAN.kingdew]);
    play(g, g.find('p1', 'hand', C.lilith));
    choose(g, [g.find('p1', 'deck', C.franky)]);
    orderBy(g, ['Kingdew', 'Hajrudin', 'Marco', 'Sai']);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-4)
        .map((c) => c.card),
    ).toEqual([VAN.kingdew, VAN.hajrudin, VAN.marco, VAN.sai]);
  });

  it('no {Egghead} card in the top 5: nothing to take, all 5 go to the bottom', () => {
    const g = game([VAN.sai, VAN.marco, VAN.hajrudin, VAN.kingdew, C.lilith]);
    play(g, g.find('p1', 'hand', C.lilith));
    if (kind(g) === 'choose') chooseNone(g);
    orderBy(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-5)
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.sai, VAN.marco, VAN.hajrudin, VAN.kingdew, C.lilith].sort());
  });

  it('only the top 5 cards are looked at: an {Egghead} card at position 6 is not offered', () => {
    const g2 = mine({
      hand: [C.lilith],
      costArea: { active: 3, rested: 0 },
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
    play(g2, g2.find('p1', 'hand', C.lilith));
    expect(choiceCards(g2)).not.toContain(C.franky);
  });
});

describe('OP07-111 Lilith: [Trigger] if your Leader is [Vegapunk], play this card', () => {
  function trig(leader: string) {
    const g = theirTurn(
      side(leader, VAN.mohji, { life: [C.lilith, ...fill(VAN.mohji, 2)] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('with a [Vegapunk] Leader it is played', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.lilith]);
  });

  it('with another Leader nothing is played and the card is trashed', () => {
    const g = trig(LD.lucci);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.lilith]);
  });
});
