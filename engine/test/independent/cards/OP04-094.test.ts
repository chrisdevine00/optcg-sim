/**
 * OP04-094 Trueno Bastardo (Black Event, cost 4, {Dressrosa}).
 * "[Main] Choose up to 1 of your opponent's Characters with a cost of 4 or less and K.O. it. If you
 *  have 15 or more cards in your trash, choose up to 1 of your opponent's Characters with a cost of 6
 *  or less instead of a Character with a cost of 4 or less."
 * "[Trigger] You may rest your Leader: K.O. up to 1 of your opponent's Characters with a cost of 5 or less."
 * Official Q&A (OP-04): at 14 trash cards, the Event itself makes 15, so a cost 6 Character can be chosen.
 * Scenery: vanilla Characters Sai (2), Hajrudin (4), Kingdew (5), Thatch (6), LittleOars Jr. (7).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  accept,
  chars,
  choiceCards,
  choose,
  chooseNone,
  kind,
  mine,
  offered,
  sorted,
  trash,
  triggerHit,
  V,
} from './helpers-op04-ind-g4.ts';

const EV = 'OP04-094';
const ALL = [V.c2, V.c4, V.c5, V.c6, V.c7];
const pile = (n: number) => Array.from({ length: n }, () => V.komachiyo);

function start(trashN: number, oppChars: string[] = ALL) {
  const g = mine({ hand: [EV], trash: pile(trashN) }, { characters: oppChars });
  play(g, g.find('p1', 'hand', EV));
  return g;
}

describe('OP04-094 Trueno Bastardo: [Main] K.O. cost 4 or less (cost 6 or less with 15+ trash); [Trigger] rest Leader: K.O. cost 5 or less', () => {
  it('under 15 trash: offers cost 4 or less only (cost 5 is not)', () => {
    const g = start(0);
    expect(choiceCards(g)).toEqual(sorted([V.c2, V.c4]));
  });

  it('K.O.s the chosen cost 4 Character (the boundary)', () => {
    const g = start(0);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(chars(g, 'p2')).not.toContain(V.c4);
    expect(trash(g, 'p2')).toEqual([V.c4]);
  });

  it('Q&A: 14 trash cards plus this Event = 15: cost 5 and 6 are offered, cost 7 is not', () => {
    const g = start(14);
    expect(choiceCards(g)).toEqual(sorted([V.c2, V.c4, V.c5, V.c6]));
  });

  it("with 15+ trash a cost 6 Character is K.O.'d", () => {
    const g = start(14);
    choose(g, [g.find('p2', 'characters', V.c6)]);
    expect(chars(g, 'p2')).not.toContain(V.c6);
  });

  it('13 trash cards plus the Event = 14: still only cost 4 or less', () => {
    const g = start(13);
    expect(choiceCards(g)).toEqual(sorted([V.c2, V.c4]));
  });

  it('"up to 1": may choose nobody', () => {
    const g = start(0);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(5);
  });

  it('"up to 1": only one Character is K.O.\'d', () => {
    const g = start(0);
    act(g, { type: 'pick', choice: g.find('p2', 'characters', V.c4) });
    expect(choiceCards(g)).toEqual([]);
    expect(chars(g, 'p2')).toHaveLength(4);
  });

  it('with no eligible Character nothing happens', () => {
    const g = start(0, [V.c5, V.c6]);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('[Trigger]: resting my Leader K.O.s a cost 5 Character (cost 6 is not offered)', () => {
    const g = triggerHit(
      { life: [EV, V.gordon, V.gordon, V.gordon] },
      { characters: [V.c5, V.c6] },
    );
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    expect(choiceCards(g)).toEqual([V.c5]);
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(chars(g, 'p2')).toEqual([V.c6]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('[Trigger]: not activating it ("may") leaves the Leader active and K.O.s nothing; the card goes to hand', () => {
    const g = triggerHit({ life: [EV, V.gordon, V.gordon, V.gordon] }, { characters: [V.c5] });
    act(g, { type: 'trigger', activate: false });
    expect(chars(g, 'p2')).toEqual([V.c5]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(EV);
  });
});
