/**
 * OP04-090 Monkey.D.Luffy (Black Character, cost 7, 7000, no Counter, {Straw Hat Crew}{Dressrosa}).
 * "This Character can also attack active Characters. [Activate:Main] [Once Per Turn] You may return 7
 *  cards from your trash to the bottom of your deck in any order: Set this Character as active. Then,
 *  this Character will not become active in your next Refresh Phase."
 * Scenery: ST04-001 Kaido (my Leader), vanilla Characters (Gordon, Sai, Marco).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, attackTargets, endTurn, passBlock, passCounter } from '../helpers.ts';
import {
  abilities,
  canActivate,
  deck,
  drive,
  kind,
  mine,
  trash,
  V,
} from './helpers-op04-ind-g4.ts';

const ME = 'OP04-090';
const SEVEN = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7];

function start(trashCards: string[] = SEVEN, p1: object = {}, p2: object = {}) {
  return mine(
    { characters: [{ card: ME, rested: true }], trash: trashCards, ...p1 },
    { characters: [V.c3], ...p2 },
  );
}

function go(g: ReturnType<typeof start>) {
  const me = g.find('p1', 'characters', ME);
  act(g, { type: 'activate', card: me, ability: abilities(g, me)[0]! });
  drive(g, 'p1');
}

describe('OP04-090 Monkey.D.Luffy: attacks active Characters; [Activate:Main] return 7 trash cards: set active, stays rested next Refresh', () => {
  it('can attack an active opposing Character (as well as the Leader)', () => {
    const g = mine({ characters: [ME] }, { characters: [V.c3] });
    expect(attackTargets(g, g.find('p1', 'characters', ME)).sort()).toEqual(
      [g.leader('p2'), g.find('p2', 'characters', V.c3)].sort(),
    );
  });

  it('returns 7 trash cards to the bottom of the deck and sets itself active', () => {
    const g = start();
    go(g);
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(22);
    expect(deck(g).slice(-7).sort()).toEqual([...SEVEN].sort());
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
  });

  it('needs 7 cards: with 6 in the trash it cannot be activated', () => {
    const g = start(SEVEN.slice(0, 6));
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('with 8 in the trash exactly 7 are returned', () => {
    const g = start([...SEVEN, V.komachiyo]);
    go(g);
    expect(trash(g)).toHaveLength(1);
    expect(deck(g)).toHaveLength(22);
  });

  it('being set active, it can attack again after attacking this turn', () => {
    const g = start(SEVEN, { characters: [ME] });
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    passBlock(g);
    passCounter(g);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
    go(g);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
    expect(attackTargets(g, g.find('p1', 'characters', ME)).length).toBeGreaterThan(0);
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = start([...SEVEN, ...SEVEN]);
    go(g);
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('"will not become active in your next Refresh Phase": it is still rested after the next turn starts', () => {
    const g = start(SEVEN, { characters: [ME] });
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    passBlock(g);
    passCounter(g);
    go(g);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    passBlock(g);
    passCounter(g);
    endTurn(g);
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('it becomes active again in the Refresh Phase after that one', () => {
    const g = start(SEVEN, { characters: [ME] });
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    passBlock(g);
    passCounter(g);
    go(g);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    passBlock(g);
    passCounter(g);
    endTurn(g);
    endTurn(g);
    endTurn(g);
    endTurn(g);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
  });

  it('control: a rested Luffy without the effect does become active in the next Refresh Phase', () => {
    const g = start();
    endTurn(g);
    endTurn(g);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
  });

  it('the card is usable on the turn it is played (Activate:Main has no summoning restriction)', () => {
    const g = start(SEVEN, { characters: [{ card: ME, rested: true, playedThisTurn: true }] });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });
});
