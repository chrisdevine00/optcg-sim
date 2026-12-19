/**
 * OP08-082 Sasaki (Character, Black, cost 1, 1000, Counter +2000, Slash, Animal Kingdom Pirates).
 *
 * Card text: "[Activate:Main] Rest 1 of your DON!! cards and you may rest this Character: Give up to 1
 * of your opponent's Characters −2 cost during this turn."
 *
 * Official Q&A (qa_op08 Q20): "Rest 1 of your DON!! cards" is an activation cost equivalent to the
 * ① cost of other cards: it is paid by resting an active DON!! in the cost area.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { endTurn } from '../helpers.ts';
import {
  activate,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  donOf,
  kind,
  LEAD,
  myTurn,
  RED,
  side,
} from './kit.ts';
import { LD, NO } from './helpers-op08-ind-g3.ts';

const SASAKI = 'OP08-082';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(LD.blackLuffy, NO.sterry2, {
      characters: [SASAKI],
      costArea: { active: 2, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [NO.sai2, NO.hajrudin4, NO.mohji1] }),
  );
}
const sasaki = (g: ReturnType<typeof game>) => g.find('p1', 'characters', SASAKI);
const cost = (g: ReturnType<typeof game>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;

describe('OP08-082 Sasaki: [Activate: Main] rest 1 DON!! and (may) rest this: −2 cost to an opposing Character this turn', () => {
  it('happy path: DON!! rested, Sasaki rested, a cost-4 Character becomes cost 2', () => {
    const g = game();
    activate(g, sasaki(g));
    choose(g, [g.find('p2', 'characters', NO.hajrudin4)]);
    expect(cost(g, NO.hajrudin4)).toBe(2);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 1 });
    expect(g.card(sasaki(g)).rested).toBe(true);
  });

  it('Q20: the DON!! rest is an activation cost: it is paid before the target is chosen, from an active DON!!', () => {
    const g = game();
    activate(g, sasaki(g));
    expect(donOf(g, 'p1').rested).toBe(1);
    expect(kind(g)).toBe('choose');
  });

  it('only the opponent’s Characters are offered', () => {
    const g = game({ characters: [SASAKI, NO.sterry2] });
    activate(g, sasaki(g));
    expect(choiceCards(g).sort()).toEqual([NO.sai2, NO.hajrudin4, NO.mohji1].sort());
  });

  it('"up to 1": only the chosen Character gets −2', () => {
    const g = game();
    activate(g, sasaki(g));
    choose(g, [g.find('p2', 'characters', NO.hajrudin4)]);
    expect(cost(g, NO.sai2)).toBe(2);
    expect(cost(g, NO.mohji1)).toBe(1);
  });

  it('"during this turn": the cost is back to normal on the opponent’s turn', () => {
    const g = game();
    activate(g, sasaki(g));
    choose(g, [g.find('p2', 'characters', NO.hajrudin4)]);
    endTurn(g);
    expect(cost(g, NO.hajrudin4)).toBe(4);
  });

  it('a cost cannot read below 0: −2 on a cost-1 Character reads 0', () => {
    const g = game();
    activate(g, sasaki(g));
    choose(g, [g.find('p2', 'characters', NO.mohji1)]);
    expect(cost(g, NO.mohji1)).toBe(0);
  });

  it('choosing none gives −2 to nobody; the cost was already paid', () => {
    const g = game();
    activate(g, sasaki(g));
    chooseNone(g);
    expect(cost(g, NO.hajrudin4)).toBe(4);
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('with no active DON!! it cannot be activated (the DON!! rest cannot be paid)', () => {
    const g = game({ costArea: { active: 0, rested: 2 } });
    expect(canActivate(g, sasaki(g))).toBe(false);
  });

  it('Sasaki is rested by its own cost, so it cannot be activated again this turn', () => {
    const g = game({ costArea: { active: 3, rested: 0 } });
    activate(g, sasaki(g));
    choose(g, [g.find('p2', 'characters', NO.sai2)]);
    expect(canActivate(g, sasaki(g))).toBe(false);
  });
});
