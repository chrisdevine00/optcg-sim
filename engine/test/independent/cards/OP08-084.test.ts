/**
 * OP08-084 Jack (Character, Black, cost 7, 8000, no Counter, Slash, Animal Kingdom Pirates).
 *
 * Card text: "This Character gains +4 cost. [Activate: Main] You may rest this Character: Draw 1 card
 * and trash 1 card from your hand. Then, K.O. up to 1 of your opponent's Characters with a cost of
 * 3 or less."
 *
 * Official Q&A (qa_op08 Q21): the +4 cost only applies on the field; in the hand the cost is 7.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  decider,
  LEAD,
  myTurn,
  payWith,
  RED,
  side,
  kind,
  theirTurn,
} from './kit.ts';
import { handOf, LD, NO, trashOf, WB } from './helpers-op08-ind-g3.ts';

const JACK = 'OP08-084';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(LD.blackLuffy, NO.sterry2, {
      characters: [JACK],
      hand: [NO.sai2],
      deck: [NO.hajrudin4, NO.mohji1, NO.mohji1],
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [NO.sunny1, NO.yamakaji3, NO.hajrudin4], ...p2 }),
  );
}
const jack = (g: ReturnType<typeof game>) => g.find('p1', 'characters', JACK);

/** Activate, then trash the drawn Hajrudin (the only choice that does not matter to the tests). */
function run(g: ReturnType<typeof game>) {
  activate(g, jack(g));
  payWith(g, [g.find('p1', 'hand', NO.hajrudin4)]);
}

describe('OP08-084 Jack: +4 cost; [Activate: Main] rest this: draw 1, trash 1, then K.O. a cost <= 3 Character', () => {
  it('Q21: the cost is 11 on the field but 7 in the hand', () => {
    const g = game({ hand: [JACK], characters: [] });
    expect(g.card(g.find('p1', 'hand', JACK)).cost).toBe(7);
    const g2 = game();
    expect(g2.card(jack(g2)).cost).toBe(11);
  });

  it('happy path: Jack rests, draws 1, trashes 1 card from hand, K.O.s a cost-3 Character', () => {
    const g = game();
    run(g);
    choose(g, [g.find('p2', 'characters', NO.yamakaji3)]);
    expect(g.card(jack(g)).rested).toBe(true);
    expect(trashOf(g)).toEqual([NO.hajrudin4]);
    expect(handOf(g)).toEqual([NO.sai2]);
    expect(trashOf(g, 'p2')).toEqual([NO.yamakaji3]);
  });

  it('you may trash any card from your hand, not only the drawn one', () => {
    const g = game();
    activate(g, jack(g));
    payWith(g, [g.find('p1', 'hand', NO.sai2)]);
    chooseNone(g);
    expect(handOf(g)).toEqual([NO.hajrudin4]);
    expect(trashOf(g)).toEqual([NO.sai2]);
  });

  it('cost limit: the cost-4 Character is not offered; cost 1 and cost 3 are', () => {
    const g = game();
    run(g);
    expect(choiceCards(g).sort()).toEqual([NO.sunny1, NO.yamakaji3].sort());
  });

  it('"up to 1": choosing none K.O.s nothing, the draw and trash still happened', () => {
    const g = game();
    run(g);
    chooseNone(g);
    expect(trashOf(g, 'p2')).toEqual([]);
    expect(trashOf(g)).toEqual([NO.hajrudin4]);
    expect(kind(g)).toBe('main');
  });

  it('only one Character is K.O.d', () => {
    const g = game();
    run(g);
    choose(g, [g.find('p2', 'characters', NO.sunny1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('Jack is rested by its own cost: it cannot be activated again, nor when already rested', () => {
    const g = game();
    run(g);
    choose(g, [g.find('p2', 'characters', NO.sunny1)]);
    expect(canActivate(g, jack(g))).toBe(false);
    const g2 = game({ characters: [{ card: JACK, rested: true }] });
    expect(canActivate(g2, jack(g2))).toBe(false);
  });

  it('with +4 cost an opposing "cost 7 or less" effect cannot reach Jack, but can reach a cost-7 Character', () => {
    const g = theirTurn(
      side(LD.blackLuffy, NO.sterry2, { characters: [JACK, WB.curiel7] }),
      side(LEAD.luffy, RED, {
        characters: [{ card: 'OP08-079', playedThisTurn: true }],
        hand: [NO.sai2, NO.sunny1],
      }),
    );
    activate(g, g.find('p2', 'characters', 'OP08-079'));
    payWith(g, [g.find('p2', 'hand', NO.sai2)]);
    expect(decider(g)).toBe('p2');
    expect(choiceCards(g)).toEqual([WB.curiel7]);
  });

  it('a cost reduction applies on top of +4: Sasaki’s −2 makes Jack cost 9', () => {
    const g = myTurn(
      side(LD.blackLuffy, NO.sterry2, {
        characters: ['OP08-082'],
        costArea: { active: 1, rested: 0 },
      }),
      side(LEAD.luffy, RED, { characters: [JACK] }),
    );
    activate(g, g.find('p1', 'characters', 'OP08-082'));
    choose(g, [g.find('p2', 'characters', JACK)]);
    expect(g.card(g.find('p2', 'characters', JACK)).cost).toBe(9);
  });
});
