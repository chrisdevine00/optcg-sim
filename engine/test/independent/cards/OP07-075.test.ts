/**
 * OP07-075 Slow-Slow Beam (Event, Purple, cost 1, type Foxy Pirates).
 *
 * Card text: "[Counter] DON!! −1 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): Give up to 1 each of your opponent's Leader and Character cards −2000 power
 * during this turn."
 *
 * Rules: CR 7-1-3-1-2 (cost paid, Event trashed, then the Counter resolves); DON!! −1 may return a
 * DON!! rested to pay the cost (RL-23). "Up to 1 each" is two independent "up to" picks. "During
 * this turn" lasts until the end of the turn, not just the battle (RL-09).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  accept,
  BLUE,
  canCounterWith,
  choiceCards,
  choose,
  chooseNone,
  count,
  donOf,
  offered,
  payDon,
  PURPLE,
  RED,
  side,
  sortedIds,
  theirTurn,
  useCounter,
  VAN,
} from './kit.ts';
import { endTurn } from '../helpers.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(G3.foxyLeader, PURPLE, { hand: [C.slowBeam], costArea: { active: 3, rested: 0 }, ...p1 }),
    side(G3.luffy, RED, { characters: [VAN.marco, VAN.sai] }),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  return g;
}

function cast(g: ReturnType<typeof game>) {
  useCounter(g, g.find('p1', 'hand', C.slowBeam), g.leader('p1'));
  if (offered(g, 'p1')) accept(g);
  payDon(g, 1);
}

describe('OP07-075 Slow-Slow Beam: [Counter] DON!! −1: −2000 to up to 1 opposing Leader and up to 1 opposing Character', () => {
  it('happy path: the attacking Leader (5000) drops to 3000 and cannot hurt the 5000 Leader; Marco drops to 3000; one DON!! returns', () => {
    const g = game();
    cast(g);
    expect(choiceCards(g)).toEqual([G3.luffy]);
    choose(g, [g.leader('p2')]);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.power(g.leader('p2'))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', VAN.sai))).toBe(4000);
    expect(donOf(g, 'p1').deck).toBe(8);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.slowBeam]);
  });

  it('the Leader pick offers only the opposing Leader; the Character pick only opposing Characters', () => {
    const g = game({ characters: [VAN.mohji] });
    cast(g);
    choose(g, [g.leader('p2')]);
    expect(choiceCards(g)).toEqual([VAN.marco, VAN.sai].sort());
  });

  it('"up to 1 each": the Leader can be left alone while a Character is chosen', () => {
    const g = game();
    cast(g);
    chooseNone(g);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', VAN.sai))).toBe(2000);
  });

  it('"up to 1 each": a Character can be left alone while the Leader is chosen', () => {
    const g = game();
    cast(g);
    choose(g, [g.leader('p2')]);
    chooseNone(g);
    expect(g.power(g.leader('p2'))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
  });

  it('only one Character is reduced (not both)', () => {
    const g = game();
    cast(g);
    choose(g, [g.leader('p2')]);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.power(g.find('p2', 'characters', VAN.sai))).toBe(4000);
  });

  it('"during this turn" (not just this battle): the reduction lasts after the battle and ends with the turn', () => {
    const g = game();
    cast(g);
    choose(g, [g.leader('p2')]);
    chooseNone(g);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p2'))).toBe(3000);
    endTurn(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('cost 1 with DON!! −1: with exactly 1 DON!! it can be used (rested to pay, then returned)', () => {
    const g = game({ costArea: { active: 1, rested: 0 } });
    expect(canCounterWith(g, g.find('p1', 'hand', C.slowBeam))).toBe(true);
    useCounter(g, g.find('p1', 'hand', C.slowBeam), g.leader('p1'));
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1, 'costRested');
    choose(g, [g.leader('p2')]);
    chooseNone(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 0, deck: 10 });
  });

  it('with no DON!! at all the cost 1 cannot be paid, so it cannot be used', () => {
    const g = game({ costArea: { active: 0, rested: 3 } });
    expect(canCounterWith(g, g.find('p1', 'hand', C.slowBeam))).toBe(false);
  });

  it('the opponent’s side only: my own Leader and Characters are never offered', () => {
    const g = game({ characters: [VAN.mohji, VAN.sai] });
    cast(g);
    choose(g, [g.leader('p2')]);
    expect(count(g, 'p1', 'characters')).toBe(2);
    expect(choiceCards(g)).not.toContain(VAN.mohji);
  });
});
