/**
 * OP04-019 Donquixote Doflamingo (Leader, Green/Purple, 5000, 4 Life).
 * "[End of Your Turn] Set up to 2 of your DON!! cards as active."
 * Q&A (QA-OP04): DON!! already given to a Character cannot be set active by this (No); the
 * effect may rest-then-activate DON!! that another [End of Your Turn] effect changed.
 * Rules: "up to 2" is 0, 1 or 2 (CR 8-4-4-1); only rested cost-area DON!! can be set active.
 */
import { describe, expect, it } from 'vitest';
import {
  count,
  don,
  endTurn,
  kind,
  myTurn,
  optionChoices,
  pickOpt,
  placed,
  SC,
  side,
  decision,
} from './helpers-op04-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';

const DOFLA = 'OP04-019';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(DOFLA, SC.c1, { costArea: { active: 0, rested: 4 }, ...p1 }),
    side(SC.croc, SC.mohji),
  );
}

describe('OP04-019 Doflamingo: [End of Your Turn] set up to 2 DON!! as active', () => {
  it('nothing happens before the turn ends', () => {
    const g = game();
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4 });
    expect(kind(g)).toBe('main');
  });

  it('happy path: with 4 rested DON!!, choosing 2 sets exactly 2 active at end of turn', () => {
    const g = game();
    endTurn(g);
    expect(decision(g)?.player).toBe('p1');
    pickOpt(g, '2');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 2 });
  });

  it('"up to 2": choosing 1 sets just 1', () => {
    const g = game();
    endTurn(g);
    pickOpt(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 3 });
  });

  it('"up to 2": choosing none leaves all rested', () => {
    const g = game();
    endTurn(g);
    pickOpt(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4 });
  });

  it('the maximum offered is 2 even with more rested DON!!', () => {
    const g = game({ costArea: { active: 0, rested: 7 } });
    endTurn(g);
    expect(optionChoices(g).sort()).toEqual(['0', '1', '2']);
    pickOpt(g, '2');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 5 });
  });

  it('with only 1 rested DON!! at most 1 can be set (2 is not offered)', () => {
    const g = game({ costArea: { active: 3, rested: 1 } });
    endTurn(g);
    // either a question limited to 0/1, or done automatically
    if (kind(g) === 'choose' && decision(g)?.player === 'p1') {
      expect(optionChoices(g)).not.toContain('2');
      pickOpt(g, '1');
    }
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0 });
  });

  it('with no rested DON!! (all active) there is nothing to set and the turn passes on', () => {
    const g = game({ costArea: { active: 5, rested: 0 } });
    endTurn(g);
    expect(decision(g)?.player).toBe('p2');
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 0 });
  });

  it('Q&A: DON!! given to a Character stay given (not set as active by this effect)', () => {
    const g = game({
      characters: [placed(SC.c3, { don: 2 })],
      costArea: { active: 0, rested: 1 },
    });
    endTurn(g);
    if (kind(g) === 'choose' && decision(g)?.player === 'p1') pickOpt(g, '1');
    const marco = g.find('p1', 'characters', SC.c3);
    expect(g.card(marco).don).toBe(2);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0, given: 2 });
  });

  it('does not fire at the end of the opponent’s turn', () => {
    const g = game({ costArea: { active: 0, rested: 4 } });
    endTurn(g);
    pickOpt(g, '0');
    // p2 is now in Main; it ends its turn: nothing is asked of p1 at the end of p2's turn.
    expect(decision(g)?.player).toBe('p2');
    endTurn(g);
    expect(count(g, 'p1', 'hand')).toBeGreaterThanOrEqual(0);
    expect(decision(g)?.kind === 'choose' && decision(g)?.source?.card === DOFLA).toBe(false);
  });
});
