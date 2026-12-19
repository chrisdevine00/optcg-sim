/**
 * OP07-096 Tempest Kick (Event, Black, cost 1, CP9).
 *
 * Card text (cards/data):
 *   effectText: "[Main] Draw 1 card. Then, if you have 10 or more cards in your trash, give up to 1
 *     of your opponent's Characters −3 cost during this turn."
 *   triggerText: "K.O. up to 1 of your opponent's Characters with a cost of 3 or less."
 *
 * Rulings: Q27 (with 9 cards in the trash when it is activated, it still gives −3 cost: the Event
 * itself is in the trash by the time the effect resolves, making 10).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock, play } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  count,
  myTurn,
  RED,
  settleYes,
  sortedIds,
  theirTurn,
  VAN,
} from './kit.ts';
import { CARD, endTurn, LEAD, side } from './helpers-op07-ind-g1.ts';

const KICK = 'OP07-096';
const BLACK = CARD.nero;

function game(trashN: number, opp: Parameters<typeof side>[2] = {}) {
  return myTurn(
    side('OP07-079', BLACK, {
      hand: [KICK],
      trash: fill(BLACK, trashN),
      costArea: { active: 2, rested: 0 },
    }),
    side(LEAD.luffy, RED, { characters: [VAN.marco, VAN.sai], ...opp }),
  );
}

function main(g: ReturnType<typeof game>) {
  play(g, g.find('p1', 'hand', KICK));
}

describe('OP07-096 Tempest Kick: [Main] draw 1; with 10+ in trash, −3 cost to up to 1 opposing Character', () => {
  it('happy path: 10 cards in trash → draw 1, Marco’s cost 3 → 0 (floored shows as 0)', () => {
    const g = game(10);
    const marco = g.find('p2', 'characters', VAN.marco);
    main(g);
    expect(count(g, 'p1', 'hand')).toBe(1);
    choose(g, [marco]);
    expect(g.card(marco).cost).toBe(0);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).cost).toBe(2);
  });

  it('Q27: 9 cards in trash before use (the Event makes 10) → the −3 is given', () => {
    const g = game(9);
    main(g);
    expect(count(g, 'p1', 'hand')).toBe(1);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).cost).toBe(0);
  });

  it('8 cards in trash (9 with the Event) → draws 1 but gives no −3 cost', () => {
    const g = game(8);
    main(g);
    expect(count(g, 'p1', 'hand')).toBe(1);
    settleYes(g, 'p1');
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cost).toBe(3);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).cost).toBe(2);
  });

  it('the draw happens regardless of the trash: empty trash draws 1', () => {
    const g = game(0);
    main(g);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('the Event is in the trash after use', () => {
    const g = game(10);
    main(g);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'trash')).toContain(KICK);
  });

  it('"up to 1": choosing no Character gives no cost reduction', () => {
    const g = game(10);
    main(g);
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cost).toBe(3);
  });

  it('only opposing Characters are offered', () => {
    const g = game(10, {});
    main(g);
    expect(choiceCards(g).sort()).toEqual([VAN.marco, VAN.sai].sort());
  });

  it('"during this turn": Marco’s cost is 3 again on the opponent’s turn', () => {
    const g = game(10);
    const marco = g.find('p2', 'characters', VAN.marco);
    main(g);
    choose(g, [marco]);
    endTurn(g);
    expect(g.card(marco).cost).toBe(3);
  });

  it('[Trigger]: K.O. up to 1 opposing Character with cost 3 or less (cost 4 is not offered)', () => {
    const g = theirTurn(
      side('OP07-079', BLACK, { life: [KICK, ...fill(BLACK, 3)] }),
      side(LEAD.luffy, RED, { characters: [VAN.hajrudin, VAN.marco, VAN.sai] }),
    );
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g).sort()).toEqual([VAN.marco, VAN.sai].sort());
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.hajrudin, VAN.sai].sort());
    expect(sortedIds(g, 'p1', 'trash')).toEqual([KICK]);
  });
});
