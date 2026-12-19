/**
 * OP06-039 You Ain't Even Worth Killing Time!! (Event, Green, cost 4, type Straw Hat Crew).
 *
 * Card text: "[Main] Choose one: Rest up to 1 of your opponent's Characters with a cost of 6 or
 * less. / K.O. up to 1 of your opponent's rested Characters with a cost of 6 or less."
 * "[Trigger] Activate this card's [Main] effect."
 *
 * Rules: "choose one" picks exactly one mode (CR 8-?); "up to 1"; cost 6 or less is inclusive;
 * the K.O. mode only reaches rested Characters. A [Trigger] that says "Activate this card's [Main]
 * effect" runs the Main effect for free (CR 10-2-3-1-1).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import {
  attackLeader,
  charsOf,
  endCounter,
  optionList,
  pickOpt,
  restedOf,
  SC,
  side,
  myTurn,
  theirTurn,
  trashOf,
} from './helpers-op06-ind-g2.ts';
import type { CardPlacement, PlayerSpec } from '@optcg/engine';

const EV = 'OP06-039';
const R = (card: string): CardPlacement => ({ card, rested: true });

function game(
  p2: (string | CardPlacement)[] = [SC.c6, SC.c7, R(SC.c5), R(SC.c7), SC.c1],
  p1: Partial<PlayerSpec> = {},
) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, { hand: [EV], costArea: { active: 4, rested: 0 }, ...p1 }),
    side(SC.croc, SC.c1, { characters: p2 }),
  );
  play(g, g.find('p1', 'hand', EV));
  return g;
}

describe("OP06-039 You Ain't Even Worth Killing Time!!: [Main] choose one: rest (cost <= 6) or K.O. a rested (cost <= 6)", () => {
  it('offers exactly two modes (option 0 is the first printed one: rest; option 1: K.O.)', () => {
    const g = game();
    expect(optionList(g).map((o) => o.id)).toEqual(['0', '1']);
  });

  it('rest mode: rests a cost-6 Character', () => {
    const g = game();
    pickOpt(g, '0');
    choose(g, [g.find('p2', 'characters', SC.c6)]);
    expect(restedOf(g, 'p2', SC.c6)).toBe(true);
    expect(charsOf(g, 'p2')).toHaveLength(5);
  });

  it('rest mode: a cost-7 Character is not offered; the rested ones may be chosen as well', () => {
    const g = game();
    pickOpt(g, '0');
    expect(choiceCards(g)).not.toContain(SC.c7);
    expect(choiceCards(g)).toContain(SC.c6);
    expect(choiceCards(g)).toContain(SC.c1);
    chooseNone(g);
  });

  it('K.O. mode: K.O.s a rested cost-5 Character', () => {
    const g = game();
    pickOpt(g, '1');
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    expect(trashOf(g, 'p2')).toEqual([SC.c5]);
  });

  it('K.O. mode: only rested Characters with cost 6 or less are offered', () => {
    const g = game([SC.c6, R(SC.c6), R(SC.c7), SC.c1]);
    pickOpt(g, '1');
    expect(choiceCards(g)).toEqual([SC.c6]);
    chooseNone(g);
  });

  it('K.O. mode does not K.O. an active Character', () => {
    const g = game([SC.c4, SC.c2]);
    pickOpt(g, '1');
    expect(choiceCards(g)).toEqual([]);
    expect(charsOf(g, 'p2')).toHaveLength(2);
  });

  it('"up to 1": choosing none in rest mode rests nothing', () => {
    const g = game();
    pickOpt(g, '0');
    chooseNone(g);
    expect(restedOf(g, 'p2', SC.c6)).toBe(false);
  });

  it('only one mode is applied: the K.O. mode does not also rest', () => {
    const g = game([SC.c4, R(SC.c2)]);
    pickOpt(g, '1');
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(restedOf(g, 'p2', SC.c4)).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('[Trigger]: activates the [Main] effect for free', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { life: [EV, SC.sunny, SC.sunny, SC.sunny] }),
      side(SC.croc, SC.c1, { characters: [SC.c4, R(SC.c3)] }),
    );
    attackLeader(g, g.find('p2', 'characters', SC.c4));
    endCounter(g);
    act(g, { type: 'trigger', activate: true });
    pickOpt(g, '1');
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(trashOf(g, 'p2')).toEqual([SC.c3]);
  });
});
