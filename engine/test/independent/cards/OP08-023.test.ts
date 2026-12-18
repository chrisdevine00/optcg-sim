/**
 * OP08-023 Carrot (Character, Green, cost 5, 6000, Counter +1000, type Minks).
 *
 * Card text (cards/data):
 *   "[On Play]/[When Attacking] Up to 1 of your opponent's rested Characters with a cost of 7 or
 *    less will not become active in your opponent's next Refresh Phase."
 *
 * Rules: the Refresh Phase sets rested cards active (CR 6-2-3); the effect keeps the chosen rested
 * Character rested through the opponent's next Refresh Phase only; "up to 1" (CR 8-4-4-1); the cost
 * bound is inclusive. Scenery costs: Sai 2, Thatch 6, LittleOars Jr. 7, Shiki 8.
 */
import { describe, expect, it } from 'vitest';
import { attack, endTurn, noDefence, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import { myTurn, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const CARROT = 'OP08-023';
const GREEN = 'OP03-023';

const rest = (card: string) => ({ card, rested: true });

function game(p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, GREEN, { hand: [CARROT], costArea: { active: 5, rested: 0 } }),
    side(SC.crocodile, 'OP02-060', {
      characters: [rest(SC.thatch), rest(SC.sai), rest(SC.littleOars), rest(SC.shiki8), SC.marco],
      ...p2,
    }),
  );
  play(g, g.find('p1', 'hand', CARROT));
  return g;
}

const opp = (g: TestGame, c: string) => g.find('p2', 'characters', c);
const isRested = (g: TestGame, c: string) => g.card(opp(g, c)).rested;

describe('OP08-023 Carrot: [On Play]/[When Attacking] a rested opposing Character (cost <= 7) stays rested next Refresh Phase', () => {
  it('only rested Characters with cost 7 or less are offered (cost 7 inclusive; not cost 8; not active ones)', () => {
    const g = game();
    expect(choiceCards(g)).toEqual([SC.thatch, SC.sai, SC.littleOars].sort());
    chooseNone(g);
  });

  it('happy path: the chosen Character is still rested after the opponent’s next Refresh Phase', () => {
    const g = game();
    choose(g, [opp(g, SC.thatch)]);
    endTurn(g);
    expect(isRested(g, SC.thatch)).toBe(true);
  });

  it('the other rested Characters do become active in that Refresh Phase', () => {
    const g = game();
    choose(g, [opp(g, SC.thatch)]);
    endTurn(g);
    expect(isRested(g, SC.sai)).toBe(false);
    expect(isRested(g, SC.littleOars)).toBe(false);
    expect(isRested(g, SC.shiki8)).toBe(false);
  });

  it('"up to 1": only one Character is held down even when several qualify', () => {
    const g = game();
    choose(g, [opp(g, SC.sai)]);
    endTurn(g);
    expect(isRested(g, SC.sai)).toBe(true);
    expect(isRested(g, SC.thatch)).toBe(false);
  });

  it('CR 8-4-4-1: choosing none changes nothing: all rested Characters refresh', () => {
    const g = game();
    chooseNone(g);
    endTurn(g);
    expect(isRested(g, SC.thatch)).toBe(false);
    expect(isRested(g, SC.sai)).toBe(false);
  });

  it('the effect lasts one Refresh Phase only: it refreshes at the following one', () => {
    const g = game();
    choose(g, [opp(g, SC.thatch)]);
    endTurn(g);
    expect(isRested(g, SC.thatch)).toBe(true);
    endTurn(g);
    endTurn(g);
    expect(isRested(g, SC.thatch)).toBe(false);
  });

  it('with no rested Character of cost 7 or less, nothing can be chosen', () => {
    const g = game({ characters: [rest(SC.shiki8), SC.marco] });
    expect(choiceCards(g)).toEqual([]);
    expect(kind(g)).toBe('main');
  });

  it('[When Attacking]: the same effect applies when Carrot attacks', () => {
    const g = myTurn(
      side(SC.luffy, GREEN, { characters: [CARROT] }),
      side(SC.crocodile, 'OP02-060', { characters: [rest(SC.thatch), rest(SC.shiki8)] }),
    );
    attack(g, g.find('p1', 'characters', CARROT), g.leader('p2'));
    expect(choiceCards(g)).toEqual([SC.thatch]);
    choose(g, [opp(g, SC.thatch)]);
    noDefence(g);
    endTurn(g);
    expect(isRested(g, SC.thatch)).toBe(true);
    expect(isRested(g, SC.shiki8)).toBe(false);
  });
});
