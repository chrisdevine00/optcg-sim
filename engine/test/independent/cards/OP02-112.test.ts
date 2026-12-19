/**
 * OP02-112 Bell-mere (Navy Character, cost 1, 1000, Counter +1000, <Ranged>).
 * "[Activate: Main] You may rest this Character: Give up to 1 of your opponent's Characters -1 cost
 *  during this turn. Then, up to 1 of your Leader or Character cards gains +1000 power during this turn."
 * Official Q&A (listed under OP02-110/112): with no opposing Character the +1000 still happens.
 * Scenery: vanilla Characters OP02-060 (V.c1), OP01-012 (V.c2), OP01-023 (V.c3, 5000), OP01-018 (V.c4).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  activate,
  C,
  canActivate,
  choose,
  chooseNone,
  cost,
  endTurn,
  mine,
  offeredCards,
  V,
} from './helpers-op02-ind-g5.ts';

const B = C.bellmere;
const bell = (g: TestGame) => g.find('p1', 'characters', B);
const game = (p1: object = {}, p2: object = { characters: [V.c3] }) =>
  mine({ characters: [B, V.c2], ...p1 }, p2);

describe('OP02-112 Bell-mere: [Activate: Main] rest: -1 cost to an opposing Character, then +1000 power', () => {
  it('rests Bell-mere, lowers a cost 3 Character to 2 and gives the Leader +1000 (6000)', () => {
    const g = game();
    activate(g, bell(g));
    choose(g, [g.find('p2', 'characters', V.c3)]);
    choose(g, [g.leader('p1')]);
    expect(g.card(bell(g)).rested).toBe(true);
    expect(cost(g, g.find('p2', 'characters', V.c3))).toBe(2);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('the +1000 may go to a Character instead (OP01-012 4000 -> 5000)', () => {
    const g = game();
    activate(g, bell(g));
    choose(g, [g.find('p2', 'characters', V.c3)]);
    choose(g, [g.find('p1', 'characters', V.c2)]);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +1000 may go to Bell-mere herself', () => {
    const g = game();
    activate(g, bell(g));
    choose(g, [g.find('p2', 'characters', V.c3)]);
    choose(g, [bell(g)]);
    expect(g.power(bell(g))).toBe(2000);
  });

  it('Q&A: with no opposing Character the +1000 power still happens', () => {
    const g = game({}, {});
    activate(g, bell(g));
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('"up to 1": the -1 cost may be skipped, the +1000 still given', () => {
    const g = game();
    activate(g, bell(g));
    chooseNone(g);
    choose(g, [g.leader('p1')]);
    expect(cost(g, g.find('p2', 'characters', V.c3))).toBe(3);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('"up to 1": the +1000 may be skipped too, Bell-mere is still rested', () => {
    const g = game();
    activate(g, bell(g));
    choose(g, [g.find('p2', 'characters', V.c3)]);
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.card(bell(g)).rested).toBe(true);
  });

  it('only opposing Characters can get -1 cost, only your own Leader or Characters +1000', () => {
    const g = game();
    activate(g, bell(g));
    expect(offeredCards(g)).toEqual([V.c3]);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    const mineCards = offeredCards(g);
    expect(mineCards).toContain(V.c2);
    expect(mineCards).toContain(B);
    expect(mineCards).not.toContain(V.c3);
  });

  it('a cost 1 Character is taken to cost 0', () => {
    const g = game({}, { characters: [V.c1] });
    activate(g, bell(g));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    chooseNone(g);
    expect(cost(g, g.find('p2', 'characters', V.c1))).toBe(0);
  });

  it('a rested Bell-mere cannot activate (the rest cost cannot be paid)', () => {
    const g = game({ characters: [{ card: B, rested: true }] });
    expect(canActivate(g, bell(g))).toBe(false);
  });

  it('a Bell-mere played this turn can still activate (no attack symbol on the rest cost)', () => {
    const g = game({ characters: [{ card: B, playedThisTurn: true }] });
    expect(canActivate(g, bell(g))).toBe(true);
  });

  it('both effects last only this turn', () => {
    const g = game();
    activate(g, bell(g));
    choose(g, [g.find('p2', 'characters', V.c3)]);
    choose(g, [g.leader('p1')]);
    endTurn(g);
    expect(cost(g, g.find('p2', 'characters', V.c3))).toBe(3);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
