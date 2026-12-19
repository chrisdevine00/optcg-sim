/**
 * OP07-048 Donquixote Doflamingo (Character, Blue, cost 3, 4000, types Donquixote Pirates / Seven
 * Warlords).
 *
 * Card text: "[Activate:Main] [Once Per Turn] (2) (You may rest the specified number of DON!! cards
 * in your cost area.): Reveal 1 card from the top of your deck. If that card is a [The Seven
 * Warlords of the Sea] type Character card with a cost of 4 or less, you may play that card rested.
 * Then, place the rest at the bottom of your deck."
 *
 * Rules: "(2)" is a rest-DON!! cost (CR 8-3-1). "Place the rest" covers the revealed card when it was
 * not played. A played card leaves the deck.
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import {
  abilities,
  accept,
  activate,
  BLUE,
  canActivate,
  count,
  decline,
  donOf,
  myTurn,
  offered,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(top: string, p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(G3.warlordLeader, BLUE, {
      characters: [C.doflamingo],
      costArea: { active: 4, rested: 0 },
      deck: [top, VAN.marco, VAN.sai, ...Array.from({ length: 12 }, () => BLUE)],
      ...p1,
    }),
    side(G3.luffy, RED),
  );
}

function use(g: ReturnType<typeof game>) {
  activate(g, g.find('p1', 'characters', C.doflamingo));
}

describe('OP07-048 Doflamingo: [Activate: Main] (2): reveal top; Warlords Character cost <=4 may be played rested', () => {
  it('happy path: a cost-3 Warlords Character is played rested; 2 DON!! are rested; the deck is one smaller', () => {
    const g = game(G3.weevil3);
    use(g);
    if (offered(g, 'p1')) accept(g);
    const w = g.find('p1', 'characters', G3.weevil3);
    expect(g.card(w).rested).toBe(true);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 2 });
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('boundary: a cost-4 Warlords Character is played', () => {
    const g = game(G3.moriaVanilla);
    use(g);
    if (offered(g, 'p1')) accept(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.doflamingo, G3.moriaVanilla].sort());
  });

  it('cost 6 Warlords Character: not played, placed at the bottom of the deck', () => {
    const g = game('OP02-055');
    use(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.doflamingo]);
    const deck = g.zone('p1', 'deck');
    expect(deck).toHaveLength(15);
    expect(deck[deck.length - 1]!.card).toBe('OP02-055');
  });

  it('not a Warlords type (Marco, cost 3): not played, placed at the bottom', () => {
    const g = game(VAN.thatch);
    use(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.doflamingo]);
    const deck = g.zone('p1', 'deck');
    expect(deck[deck.length - 1]!.card).toBe(VAN.thatch);
    expect(deck[0]!.card).toBe(VAN.marco);
  });

  it('a Warlords card that is not a Character (Event Love-Love Mellow) is not played', () => {
    const g = game('ST03-017');
    use(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.doflamingo]);
    const deck = g.zone('p1', 'deck');
    expect(deck[deck.length - 1]!.card).toBe('ST03-017');
  });

  it('"you may": declining the play places the revealed Warlords Character at the bottom', () => {
    const g = game(G3.weevil3);
    const doffy = g.find('p1', 'characters', C.doflamingo);
    act(g, { type: 'activate', card: doffy, ability: abilities(g, doffy)[0]! });
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.doflamingo]);
    const deck = g.zone('p1', 'deck');
    expect(deck).toHaveLength(15);
    expect(deck[deck.length - 1]!.card).toBe(G3.weevil3);
  });

  it('[Once Per Turn]: after one use Doflamingo cannot be activated again this turn', () => {
    const g = game(VAN.thatch);
    use(g);
    expect(canActivate(g, g.find('p1', 'characters', C.doflamingo))).toBe(false);
  });

  it('cost (2): with fewer than 2 active DON!! it cannot be activated', () => {
    const g = game(G3.weevil3, { costArea: { active: 1, rested: 3 } });
    expect(canActivate(g, g.find('p1', 'characters', C.doflamingo))).toBe(false);
  });

  it('the DON!! are rested even when the revealed card is not played', () => {
    const g = game(VAN.thatch);
    use(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 2 });
  });
});
