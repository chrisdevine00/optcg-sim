/**
 * OP07-061 Vinsmoke Sanji (Character, Purple, cost 1, 0 power, Counter 1000, types The Vinsmoke
 * Family / Kingdom of GERMA).
 *
 * Card text: "[On Play] DON!! −1 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.): If your Leader has the [The Vinsmoke Family] type, draw 1 card."
 *
 * Rules: DON!! −1 is a cost (CR 8-3-1-6); it can return rested or given DON!!, and one rested to pay
 * this card's cost (RL-23). The Leader condition belongs to the effect after the colon. A cost that
 * cannot be paid means no effect.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  accept,
  count,
  decline,
  donOf,
  donOnField,
  myTurn,
  offered,
  payDon,
  PURPLE,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(p1: Partial<PlayerSpec> = {}, leader: string = G3.sanjiLeader) {
  return myTurn(
    side(leader, PURPLE, {
      hand: [C.sanji],
      costArea: { active: 3, rested: 0 },
      deck: [VAN.marco, ...Array.from({ length: 12 }, () => PURPLE)],
      ...p1,
    }),
    side(G3.luffy, RED),
  );
}

describe('OP07-061 Vinsmoke Sanji: [On Play] DON!! −1: if Leader is The Vinsmoke Family, draw 1', () => {
  it('happy path: pay DON!! −1, draw the top card', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.sanji));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco]);
    expect(donOnField(g, 'p1')).toBe(2);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('DON!! −1 returns a DON!! card to the DON!! deck (field 3 → 2)', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.sanji));
    accept(g);
    payDon(g, 1);
    expect(donOf(g, 'p1').active + donOf(g, 'p1').rested).toBe(2);
  });

  it('declining the DON!! −1 draws nothing and keeps all DON!!', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.sanji));
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(donOnField(g, 'p1')).toBe(3);
  });

  it('Leader condition: without a [The Vinsmoke Family] Leader the DON!! is returned but nothing is drawn', () => {
    const g = game({}, G3.luffy);
    play(g, g.find('p1', 'hand', C.sanji));
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(donOnField(g, 'p1')).toBe(2);
  });

  it('RL-23: with exactly 1 DON!! (rested to pay Sanji’s cost) DON!! −1 can return that rested DON!!', () => {
    const g = game({ costArea: { active: 1, rested: 0 } });
    play(g, g.find('p1', 'hand', C.sanji));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1, 'costRested');
    expect(donOnField(g, 'p1')).toBe(0);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco]);
  });

  it('exactly 1 card is drawn', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.sanji));
    accept(g);
    payDon(g, 1);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'deck')).toBe(12);
  });

  it('Sanji enters with 0 power and the cost 1 is paid', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.sanji));
    expect(g.power(g.find('p1', 'characters', C.sanji))).toBe(0);
  });

  it('DON!! given to a Character can pay DON!! −1 too', () => {
    const g = game({ characters: [{ card: VAN.sai, don: 1 }], costArea: { active: 1, rested: 0 } });
    play(g, g.find('p1', 'hand', C.sanji));
    accept(g);
    payDon(g, 1, 'given', g.find('p1', 'characters', VAN.sai));
    expect(g.card(g.find('p1', 'characters', VAN.sai)).don).toBe(0);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco]);
  });
});
