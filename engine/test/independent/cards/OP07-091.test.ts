/**
 * OP07-091 Monkey.D.Luffy (Character, Black, cost 5, 6000, Counter +1000, type Straw Hat Crew).
 *
 * Card text (cards/data):
 *   "[When Attacking] Trash up to 1 of your opponent's Characters with a cost of 2 or less. Then,
 *    place any number of Character cards with a cost of 4 or more from your trash at the bottom of
 *    your deck in any order. This Character gains +1000 power during this turn for every 3 cards
 *    placed at the bottom of your deck."
 *
 * Rules: "up to"/"any number" allow 0 (CR 8-4-4-1); the +1000 per 3 is counted on cards actually
 * placed. Q23: placing 5 cards gives +1000 (floor of 5/3).
 */
import { describe, expect, it } from 'vitest';
import { attack, decision, endTurn, noDefence } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import { VAN } from './kit.ts';
import { C, mine, orderBy } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const BIG: string[] = [
  VAN.hajrudin,
  VAN.kingdew,
  VAN.thatch,
  VAN.littleOars,
  VAN.shiki8,
  VAN.hajrudin,
];

function game(trash: string[], p2: Partial<PlayerSpec> = { characters: [VAN.sai] }) {
  const g = mine({ characters: [C.luffy91], trash }, p2);
  const luffy = g.find('p1', 'characters', C.luffy91);
  attack(g, luffy, g.leader('p2'));
  return { g, luffy };
}

/** Trash nothing from the opponent (if asked), then place `n` of the trashed big Characters. */
function run(g: ReturnType<typeof game>['g'], place: number) {
  if (kind(g) === 'choose' && choiceCards(g).includes(VAN.sai)) chooseNone(g);
  if (kind(g) !== 'choose') return;
  const ids = g
    .zone('p1', 'trash')
    .filter((c) => BIG.includes(c.card))
    .slice(0, place)
    .map((c) => c.instance);
  if (place === 0) chooseNone(g);
  else choose(g, ids);
  orderBy(g);
}

describe('OP07-091 Luffy: [When Attacking] trash an opposing Character with cost 2 or less', () => {
  it('happy path: the opponent’s cost-2 Character goes to the trash', () => {
    const { g } = game([]);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VAN.sai]);
  });

  it('only cost 2 or less is offered (cost 1 and 2 yes, cost 3 and 4 no)', () => {
    const { g } = game([], { characters: [VAN.komachiyo, VAN.sai, VAN.marco, VAN.hajrudin] });
    expect(choiceCards(g)).toEqual([VAN.komachiyo, VAN.sai].sort());
  });

  it('"up to 1": choosing none leaves the opponent’s Characters', () => {
    const { g } = game([]);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('"Then" continues when nothing was trashed: cards can still be placed from the trash', () => {
    const { g, luffy } = game([VAN.hajrudin, VAN.kingdew, VAN.thatch], {
      characters: [VAN.thatch],
    });
    // No target of cost 2 or less: go straight to the trash pick.
    expect(choiceCards(g).sort()).toEqual([VAN.hajrudin, VAN.kingdew, VAN.thatch].sort());
    choose(
      g,
      g.zone('p1', 'trash').map((c) => c.instance),
    );
    orderBy(g);
    expect(g.power(luffy)).toBe(7000);
  });
});

describe('OP07-091 Luffy: place Characters (cost 4+) from the trash at the bottom, +1000 per 3', () => {
  it('only Character cards with cost 4 or more in your trash are offered', () => {
    const { g } = game([VAN.hajrudin, VAN.marco, VAN.kingdew, 'OP07-094', VAN.sai]);
    chooseNone(g);
    expect(choiceCards(g).sort()).toEqual([VAN.hajrudin, VAN.kingdew].sort());
  });

  it('3 cards placed: all three end at the bottom of the deck and Luffy gains +1000', () => {
    const { g, luffy } = game([VAN.hajrudin, VAN.kingdew, VAN.thatch]);
    const before = g.zone('p1', 'deck').length;
    run(g, 3);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(g.zone('p1', 'deck')).toHaveLength(before + 3);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-3)
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.hajrudin, VAN.kingdew, VAN.thatch].sort());
    expect(g.power(luffy)).toBe(7000);
  });

  it('"in any order": the chosen order puts the first-named card higher in the deck', () => {
    const { g } = game([VAN.hajrudin, VAN.kingdew]);
    chooseNone(g);
    choose(
      g,
      g.zone('p1', 'trash').map((c) => c.instance),
    );
    orderBy(g, ['Kingdew', 'Hajrudin']);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card),
    ).toEqual([VAN.kingdew, VAN.hajrudin]);
  });

  it('fewer than 3 placed: no bonus (2 cards, power stays 6000)', () => {
    const { g, luffy } = game([VAN.hajrudin, VAN.kingdew]);
    run(g, 2);
    expect(g.power(luffy)).toBe(6000);
  });

  it('Q23: 5 cards placed give +1000 only', () => {
    const { g, luffy } = game(BIG.slice(0, 5));
    run(g, 5);
    expect(g.power(luffy)).toBe(7000);
  });

  it('6 cards placed give +2000', () => {
    const { g, luffy } = game(BIG);
    run(g, 6);
    expect(g.power(luffy)).toBe(8000);
  });

  it('"any number": placing none is allowed and gives no bonus', () => {
    const { g, luffy } = game([VAN.hajrudin]);
    run(g, 0);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    expect(g.power(luffy)).toBe(6000);
    expect(decision(g)?.kind).toBe('block');
  });

  it('"during this turn": the bonus is still there after the battle and gone next turn', () => {
    const { g, luffy } = game([VAN.hajrudin, VAN.kingdew, VAN.thatch]);
    run(g, 3);
    noDefence(g);
    expect(g.power(luffy)).toBe(7000);
    endTurn(g);
    expect(g.power(luffy)).toBe(6000);
  });
});
