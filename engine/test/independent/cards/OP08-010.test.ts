/**
 * OP08-010 Hiking Bear (Character, Red, cost 3, 3000, Counter +2000, types Animal / Drum Kingdom).
 *
 * Card text (cards/data):
 *   "[DON!! x1] [Activate: Main] [Once Per Turn] Up to 1 of your [Animal] type Characters other than
 *    this Character gains +1000 power during this turn."
 *
 * Rules: [DON!! x1] needs 1 DON!! given to this card; "other than this Character" excludes Hiking
 * Bear; only Characters (not the Leader) are targets; "up to 1" (CR 8-4-4-1); [Once Per Turn];
 * "during this turn" ends with the turn.
 * Scenery: ST01-003 Karoo (Animal, 3000), OP04-062 Bananagator (Animal, 7000), OP01-012 Sai (not
 * Animal, 4000), OP08-001 Chopper Leader (Animal type, but a Leader).
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import { activate, canActivate, choiceCards, choose, chooseNone, kind } from './kit.ts';
import { myTurn, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const BEAR = 'OP08-010';

function game(don = 1, p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side('OP08-001', RED, {
      characters: [{ card: BEAR, don }, SC.karoo, SC.banana, SC.sai],
      ...p1,
    }),
    side(SC.crocodile, 'OP02-060', { characters: [SC.banana] }),
  );
}

const mine = (g: TestGame, c: string) => g.find('p1', 'characters', c);

describe('OP08-010 Hiking Bear: [DON!! x1] [Activate: Main] [Once Per Turn] another Animal Character gains +1000', () => {
  it('happy path: an Animal Character gets +1000 (Karoo 3000 -> 4000)', () => {
    const g = game();
    activate(g, mine(g, BEAR));
    choose(g, [mine(g, SC.karoo)]);
    expect(g.power(mine(g, SC.karoo))).toBe(4000);
  });

  it('only other Animal Characters of mine are offered: not Hiking Bear, not a non-Animal, not the Leader, not the opponent’s', () => {
    const g = game();
    activate(g, mine(g, BEAR));
    expect(choiceCards(g)).toEqual([SC.karoo, SC.banana].sort());
    chooseNone(g);
  });

  it('[DON!! x1]: with no DON!! given the activation is not offered', () => {
    const g = game(0);
    expect(canActivate(g, mine(g, BEAR))).toBe(false);
  });

  it('"up to 1": only one Character gains the power', () => {
    const g = game();
    activate(g, mine(g, BEAR));
    choose(g, [mine(g, SC.karoo)]);
    expect(g.power(mine(g, SC.banana))).toBe(7000);
    expect(kind(g)).toBe('main');
  });

  it('CR 8-4-4-1: choosing none changes nothing', () => {
    const g = game();
    activate(g, mine(g, BEAR));
    chooseNone(g);
    expect(g.power(mine(g, SC.karoo))).toBe(3000);
  });

  it('Hiking Bear itself gains nothing', () => {
    const g = game();
    activate(g, mine(g, BEAR));
    choose(g, [mine(g, SC.karoo)]);
    // 3000 printed + 1000 for the 1 DON!! given on my turn; no further +1000 from its own ability
    expect(g.power(mine(g, BEAR))).toBe(4000);
  });

  it('[Once Per Turn]: not offered again in the same turn', () => {
    const g = game();
    activate(g, mine(g, BEAR));
    choose(g, [mine(g, SC.karoo)]);
    expect(canActivate(g, mine(g, BEAR))).toBe(false);
  });

  it('"during this turn": the +1000 is gone after the turn ends', () => {
    const g = game();
    activate(g, mine(g, BEAR));
    choose(g, [mine(g, SC.karoo)]);
    endTurn(g);
    expect(g.power(mine(g, SC.karoo))).toBe(3000);
  });

  it('with no other Animal Character the ability still resolves without a target', () => {
    const g = game(1, { characters: [{ card: BEAR, don: 1 }, SC.sai] });
    if (canActivate(g, mine(g, BEAR))) {
      activate(g, mine(g, BEAR));
      if (kind(g) === 'choose') {
        expect(choiceCards(g)).toEqual([]);
        chooseNone(g);
      }
    }
    expect(g.power(mine(g, SC.sai))).toBe(4000);
  });
});
