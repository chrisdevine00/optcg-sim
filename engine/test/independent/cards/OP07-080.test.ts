/**
 * OP07-080 Kaku (Character, Black, cost 4, 5000, Counter 2000, type CP0).
 *
 * Card text: "[On Play] You may place 2 cards with a type including "CP" from your trash at the bottom
 * of your deck in any order: Give up to 1 of your opponent's Characters −3 cost during this turn."
 *
 * Rules: placing the 2 cards is the "you may" cost (CR 8-3-1); "type including" is a substring match
 * (CR 2-4-3-1), so CP0, CP6 and CP9 all qualify. A cost reduction lasts to the end of the turn and
 * is not lost by a lower bound until the end of calculation (CR 1-3-6-2: a negative cost counts as
 * 0 outside the calculation). Cost 3 or less is not required of the target: any opposing Character.
 */
import { describe, expect, it } from 'vitest';
import { endTurn, play } from '../helpers.ts';
import {
  accept,
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  decline,
  kind,
  myTurn,
  offered,
  outcomes,
  payWith,
  reachablePickSets,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const TRASH = [G3.kumadori, G3.nero, G3.jerry, VAN.mohji];

function game(trash: string[] = TRASH, p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(G3.luffy, BLUE, { hand: [C.kaku], costArea: { active: 4, rested: 0 }, trash, ...p1 }),
    side(G3.luffy, RED, { characters: [VAN.marco, VAN.sai] }),
  );
}

function cast(g: TestGame, pay: string[] = [G3.kumadori, G3.nero]) {
  play(g, g.find('p1', 'hand', C.kaku));
  expect(offered(g, 'p1')).toBe(true);
  accept(g);
  payWith(
    g,
    pay.map((c) => g.find('p1', 'trash', c)),
  );
  settleOrder(g);
}

/** The engine asks for the order of cards placed "in any order"; take the first listed order. */
function settleOrder(g: TestGame) {
  for (let i = 0; i < 10 && kind(g) === 'order'; i++)
    g.act(g.legal().find((a) => a.type === 'order')!);
}

describe('OP07-080 Kaku: [On Play] place 2 CP cards from trash at the bottom: −3 cost to an opposing Character', () => {
  it('happy path: 2 CP cards go to the bottom of the deck; Marco’s cost drops from 3 to 0 this turn', () => {
    const g = game();
    cast(g);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cost).toBe(0);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([G3.jerry, VAN.mohji].sort());
    const deck = g.zone('p1', 'deck');
    expect(deck).toHaveLength(17);
    expect(
      deck
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([G3.kumadori, G3.nero].sort());
  });

  it('the cost is reduced by exactly 3: Hajrudin (cost 4) becomes 1', () => {
    const g2 = myTurn(
      side(G3.luffy, BLUE, { hand: [C.kaku], costArea: { active: 4, rested: 0 }, trash: TRASH }),
      side(G3.luffy, RED, { characters: [VAN.hajrudin] }),
    );
    cast(g2);
    choose(g2, [g2.find('p2', 'characters', VAN.hajrudin)]);
    expect(g2.card(g2.find('p2', 'characters', VAN.hajrudin)).cost).toBe(1);
  });

  it('CR 1-3-6-2: a cost reduced below 0 reads as 0 (Sai cost 2, −3)', () => {
    const g = game();
    cast(g);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).cost).toBe(0);
  });

  it('type including "CP": CP0, CP6 and CP9 all count; a non-CP card is not a valid cost card', () => {
    const g = game([G3.jerry, G3.kumadori, C.kalifa, VAN.mohji, VAN.marco]);
    play(g, g.find('p1', 'hand', C.kaku));
    accept(g);
    const cards = new Set(
      [...reachablePickSets(g, 2)].flatMap((k) => k.split('+')).filter(Boolean),
    );
    expect([...cards].sort()).toEqual([G3.jerry, G3.kumadori, C.kalifa].sort());
  });

  it('with only 1 CP card in the trash the cost cannot be paid: no effect, trash unchanged', () => {
    const g = game([G3.kumadori, VAN.mohji, VAN.marco]);
    play(g, g.find('p1', 'hand', C.kaku));
    if (offered(g, 'p1')) decline(g);
    expect(count(g, 'p1', 'trash')).toBe(3);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cost).toBe(3);
  });

  it('"you may": declining the cost leaves the trash and the target’s cost unchanged', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.kaku));
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(count(g, 'p1', 'trash')).toBe(4);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cost).toBe(3);
  });

  it('CR 8-4-4-1: "up to 1" lets the player pay and then choose no target', () => {
    const g = game();
    cast(g);
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cost).toBe(3);
    expect(count(g, 'p1', 'trash')).toBe(2);
  });

  it('opposing Characters only: my own Characters are not offered', () => {
    const g = game(TRASH, { characters: [VAN.mohji] });
    cast(g);
    expect(choiceCards(g)).toEqual([VAN.marco, VAN.sai].sort());
  });

  it('"during this turn": the cost reduction ends with the turn', () => {
    const g = game();
    cast(g);
    const marco = g.find('p2', 'characters', VAN.marco);
    choose(g, [marco]);
    expect(g.card(marco).cost).toBe(0);
    endTurn(g);
    expect(g.card(marco).cost).toBe(3);
  });

  it('"in any order": either order of the two placed CP cards at the bottom of the deck can be reached', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.kaku));
    const out = outcomes(g, 'p1', (x) =>
      x
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .join('>'),
    );
    expect(out.has(`${G3.kumadori}>${G3.nero}`) && out.has(`${G3.nero}>${G3.kumadori}`)).toBe(true);
  });
});
