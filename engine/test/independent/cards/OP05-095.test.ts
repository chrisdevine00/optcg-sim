/**
 * OP05-095 Dragon Claw (Event, Black, cost 2, types Revolutionary Army / Dressrosa).
 *
 * Card text (cards/data):
 *   "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle.
 *    Then, if you have 15 or more cards in your trash, K.O. up to 1 of your opponent's Characters
 *    with a cost of 4 or less."
 *
 * Rules: RL-08 "during this battle" ends with the battle. "Then" is sequencing: the K.O. needs the
 * trash condition only. Q&A (printed under OP05-092): with 14 cards in the trash this [Counter] can
 * still K.O.: the Event itself is in the trash when its effect resolves, making 15.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, passBlock } from '../helpers.ts';
import { cards, SC, sorted } from './helpers-op05-ind-g4.ts';
import {
  canCounterWith,
  choose,
  chooseIfAsked,
  chooseNone,
  decider,
  kind,
  offered,
  accept,
  reachablePickSets,
  side,
  theirTurn,
  useCounter,
} from './kit.ts';
import type { PlayerSpec } from '@optcg/engine';

const DC = 'OP05-095';

function game(
  trashSize: number,
  p1: Partial<PlayerSpec> = {},
  p2Chars: string[] = [SC.hajrudin, SC.kingdew],
) {
  const g = theirTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [DC],
      trash: fill(SC.sai, trashSize),
      costArea: { active: 2, rested: 0 },
      deck: fill(SC.mohji, 5),
      ...p1,
    }),
    side(SC.luffy, SC.sunny, { characters: p2Chars }),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  return g;
}

function use(g: ReturnType<typeof game>, target: string = g.leader('p1')) {
  useCounter(g, g.find('p1', 'hand', DC), target);
  if (offered(g, 'p1')) accept(g);
  chooseIfAsked(g, [target]);
}

describe('OP05-095 Dragon Claw: [Counter] +4000, then with 15+ trash cards K.O. a cost-4-or-less Character', () => {
  it('+4000: the Leader (5000) is 9000 during the battle, so the 5000 attack fails', () => {
    const g = game(0);
    const l = g.leader('p1');
    use(g, l);
    expect(g.power(l)).toBe(9000);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(4);
  });

  it('the +4000 may go on a Character instead of the Leader', () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, {
        hand: [DC],
        characters: [{ card: SC.sai, rested: true }],
        costArea: { active: 2, rested: 0 },
        deck: fill(SC.mohji, 5),
      }),
      side(SC.luffy, SC.sunny, { characters: [SC.kingdew] }),
    );
    const sai = g.find('p1', 'characters', SC.sai);
    attack(g, g.find('p2', 'characters', SC.kingdew), sai);
    passBlock(g);
    use(g, sai);
    expect(g.power(sai)).toBe(8000);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('with 15 cards in the trash: K.O. a cost-4 Character; the cost-5 one is not offered', () => {
    const g = game(15);
    use(g);
    expect(kind(g)).toBe('choose');
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sets).toEqual([SC.hajrudin]);
    choose(g, [g.find('p2', 'characters', SC.hajrudin)]);
    expect(cards(g, 'p2', 'characters')).toEqual([SC.kingdew]);
  });

  it('with 16 or more cards the K.O. is also available', () => {
    const g = game(20);
    use(g);
    choose(g, [g.find('p2', 'characters', SC.hajrudin)]);
    expect(cards(g, 'p2', 'characters')).toEqual([SC.kingdew]);
  });

  it('Q&A: with 14 cards in the trash (15 with Dragon Claw itself) the K.O. still happens', () => {
    const g = game(14);
    use(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', SC.hajrudin)]);
    expect(cards(g, 'p2', 'characters')).toEqual([SC.kingdew]);
  });

  it('with 13 cards in the trash (14 with Dragon Claw) there is no K.O. but the +4000 still applies', () => {
    const g = game(13);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(kind(g)).not.toBe('choose');
    expect(cards(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": the K.O. can be declined', () => {
    const g = game(15);
    use(g);
    chooseNone(g);
    expect(cards(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('it costs 2 DON!! and is only usable in the Counter Step with the DON!!', () => {
    const g = game(15, { costArea: { active: 1, rested: 1 } });
    expect(decider(g)).toBe('p1');
    expect(canCounterWith(g, g.find('p1', 'hand', DC))).toBe(false);
  });

  it('the +4000 ends with the battle (RL-08)', () => {
    const g = game(0);
    use(g);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Dragon Claw ends in the trash', () => {
    const g = game(0);
    use(g);
    expect(sorted(cards(g, 'p1', 'trash'))).toContain(DC);
  });
});
