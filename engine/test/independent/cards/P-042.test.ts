/**
 * P-042 Roronoa Zoro (Yellow Character, cost 4, 5000, Counter +1000).
 * Card text: no effect text. [Trigger] K.O. up to 1 of your opponent's Characters with a cost of 4 or less.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  C,
  choiceCards,
  choose,
  chooseNone,
  inst,
  kind,
  LD,
  myTurn,
  passBlock,
  playFromHand,
  side,
  theirTurn,
  times,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-042';

function triggered(oppChars: string[], myChars: string[] = []) {
  const g = theirTurn(
    side(LD.luffy, C.gordon, { life: [ME, ...times(3, C.gordon)], characters: myChars }),
    side(LD.kaido, C.mohji, { characters: oppChars }),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  expect(kind(g)).toBe('trigger');
  return g;
}

const oppCards = (g: ReturnType<typeof triggered>) =>
  g
    .zone('p2', 'characters')
    .map((c) => c.card)
    .sort();

describe('P-042 Roronoa Zoro [Trigger]: K.O. up to 1 Character with cost 4 or less', () => {
  it('K.O.s a cost 4 Character (boundary: 4 or less includes 4)', () => {
    const g = triggered([C.c4, C.c5]);
    act(g, { type: 'trigger', activate: true });
    choose(g, [inst(g, 'p2', 'characters', C.c4)]);
    expect(oppCards(g)).toEqual([C.c5]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([C.c4]);
  });

  it('offers cost 1 to 4 Characters and not cost 5 or more', () => {
    const g = triggered([C.sunny, C.c3, C.c4, C.c5, C.c6]);
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g)).toEqual([C.sunny, C.c3, C.c4].sort());
  });

  it("only the opponent's Characters are offered, not mine", () => {
    const g = triggered([C.c3], [C.c2]);
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g)).toEqual([C.c3]);
  });

  it('"up to 1": choosing nothing K.O.s nothing', () => {
    const g = triggered([C.c3, C.c4]);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(oppCards(g)).toEqual([C.c3, C.c4].sort());
  });

  it('K.O.s only one Character even when several qualify', () => {
    const g = triggered([C.c3, C.c4, C.c2]);
    act(g, { type: 'trigger', activate: true });
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    expect(oppCards(g)).toHaveLength(2);
  });

  it('declining the Trigger K.O.s nothing and the card goes to the hand', () => {
    const g = triggered([C.c3]);
    act(g, { type: 'trigger', activate: false });
    expect(oppCards(g)).toEqual([C.c3]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ME]);
  });

  it('no Character with cost 4 or less: nothing to choose (only cost 5+ present)', () => {
    const g = triggered([C.c5, C.c6]);
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([]);
    expect(oppCards(g)).toEqual([C.c5, C.c6].sort());
  });

  it('it has no [On Play]: playing it from hand does nothing else', () => {
    const g = myTurn(
      side(LD.luffy, C.gordon, { hand: [ME], costArea: { active: 5, rested: 0 } }),
      side(LD.kaido, C.mohji, { characters: [C.c3] }),
    );
    playFromHand(g, ME);
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(g.power(inst(g, 'p1', 'characters', ME))).toBe(5000);
  });

  it('is a Counter +1000 card in hand', () => {
    const g = myTurn(side(LD.luffy, C.gordon, { hand: [ME] }), side(LD.kaido, C.mohji));
    expect(g.card(g.find('p1', 'hand', ME)).counter).toBe(1000);
  });
});
