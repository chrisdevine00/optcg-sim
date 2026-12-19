/**
 * OP08-054 You Can't Take Our King This Early in the Game. (Event, Blue, cost 3, type Whitebeard Pirates).
 *
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +3000 power during this
 * battle. Then, reveal 1 card from the top of your deck and play up to 1 Character card with a
 * type including "Whitebeard Pirates" and a cost of 3 or less. Then, place the rest at the top or
 * bottom of your deck."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  canCounterWith,
  choiceCards,
  choose,
  chooseIfAsked,
  chooseNone,
  donOf,
  eventCounterTargets,
  kind,
  LEAD,
  side,
  theirTurn,
  useCounter,
} from './kit.ts';
import { charsOf, deckOf, LD, NO, pickOpt, WB } from './helpers-op08-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

const EV = 'OP08-054';

function game(top: string[], p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(LD.croc, NO.mohji1, {
      hand: [EV],
      deck: [...top, NO.mohji1, NO.mohji1],
      costArea: { active: 3, rested: 0 },
      characters: [NO.sterry2],
      ...p1,
    }),
    side(LEAD.luffy, NO.sunny1, { characters: [NO.sai2] }),
  );
  attack(g, g.find('p2', 'characters', NO.sai2), g.leader('p1'));
  passBlock(g);
  return g;
}

function use(g: ReturnType<typeof game>, target: string) {
  useCounter(g, g.find('p1', 'hand', EV), target);
  chooseIfAsked(g, [target]);
}

describe('OP08-054 You Can’t Take Our King...: [Counter] +3000, then reveal 1 and play a Whitebeard Pirates cost <= 3', () => {
  it('happy path: Leader +3000 for the battle, and a cost-3 Whitebeard Character from the top is played', () => {
    const g = game([WB.namule3]);
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(choiceCards(g)).toEqual([WB.namule3]);
    choose(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(charsOf(g)).toEqual([WB.namule3, NO.sterry2].sort());
    expect(donOf(g, 'p1').rested).toBe(3);
  });

  it('the boost wins the battle: the Leader takes no damage, and the +3000 ends with the battle', () => {
    const g = game([NO.hajrudin4]);
    use(g, g.leader('p1'));
    pickOpt(g, 'top');
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('without the card the Leader (5000) would take damage from the 4000... (control: Sai 4000 loses to 5000)', () => {
    const g = game([NO.hajrudin4]);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('target: the Leader or any of your Characters', () => {
    const g = game([NO.hajrudin4]);
    expect(eventCounterTargets(g, g.find('p1', 'hand', EV)).sort()).toEqual(
      [g.leader('p1'), g.find('p1', 'characters', NO.sterry2)].sort(),
    );
  });

  it('a Character may be the target of the +3000', () => {
    const g = game([NO.hajrudin4]);
    const sterry = g.find('p1', 'characters', NO.sterry2);
    use(g, sterry);
    expect(g.power(sterry)).toBe(7000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('a cost-4 Whitebeard Character is not playable (cost 3 or less)', () => {
    const g = game([WB.atmos4]);
    use(g, g.leader('p1'));
    expect(choiceCards(g)).toEqual([]);
    pickOpt(g, 'bottom');
    expect(deckOf(g)[deckOf(g).length - 1]).toBe(WB.atmos4);
    expect(charsOf(g)).toEqual([NO.sterry2]);
  });

  it('"up to 1": declining the play keeps the card in the deck; the +3000 is unaffected', () => {
    const g = game([WB.namule3]);
    use(g, g.leader('p1'));
    chooseNone(g);
    pickOpt(g, 'top');
    expect(deckOf(g)[0]).toBe(WB.namule3);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('a non-Whitebeard card on top is not offered; the boost still applies', () => {
    const g = game([NO.yamakaji3]);
    use(g, g.leader('p1'));
    expect(choiceCards(g)).toEqual([]);
    pickOpt(g, 'top');
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('costs 3: not usable with only 2 active DON!!', () => {
    const g = game([WB.namule3], { costArea: { active: 2, rested: 1 } });
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, g.find('p1', 'hand', EV))).toBe(false);
  });
});
