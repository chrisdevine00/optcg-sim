/**
 * OP05-059 Let Us Begin the World of Violence!!! (Event, Blue, cost 5).
 *
 * Card text: "[Main] If your Leader is multicolored, draw 1 card. Then, return up to 1 Character with
 * a cost of 5 or less to the owner's hand. [Trigger] If your Leader is multicolored, draw 2 cards."
 */
import { describe, expect, it } from 'vitest';
import { attack, passBlock } from '../helpers.ts';
import {
  accept,
  act,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  decision,
  fillN,
  handIds,
  LD,
  mine,
  playCard,
  SC,
  theirs,
} from './helpers-op05-ind-g3.ts';
import { PURPLE } from './kit.ts';

const ME = 'OP05-059';
const cast = (leader: string, p1: object = {}, p2: object = {}) =>
  mine({ hand: [ME], deck: [SC.c2, SC.c3, SC.c4, ...fillN(PURPLE, 12)], ...p1 }, p2, leader);

describe('OP05-059 Let Us Begin the World of Violence!!!', () => {
  it('multicoloured Leader: draws 1 (the top card), then returns a Character to hand', () => {
    const g = cast(LD.multi, { characters: [SC.c3] });
    playCard(g, ME);
    expect(handIds(g)).toEqual([SC.c2]);
    choose(g, [g.find('p1', 'characters', SC.c3)]);
    expect(handIds(g)).toEqual([SC.c2, SC.c3].sort());
    expect(charIds(g)).toEqual([]);
  });

  it('mono-coloured Leader: no draw and no return (owner 2026-12-21, CR 4-10-2: "Then" follows the failed "if")', () => {
    const g = cast(LD.blue, { characters: [SC.c3] });
    playCard(g, ME);
    expect(decision(g)?.kind).toBe('main');
    expect(handIds(g)).toEqual([]);
    expect(charIds(g)).toEqual([SC.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
  });

  it('either player Characters may be returned; an opposing one goes to its owner hand', () => {
    const g = cast(LD.multi, { characters: [SC.c3] }, { characters: [SC.c5] });
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c3, SC.c5].sort());
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    expect(handIds(g, 'p2')).toContain(SC.c5);
    expect(charIds(g, 'p2')).toEqual([]);
  });

  it('cost 5 is allowed, cost 6 is not', () => {
    const g = cast(LD.multi, {}, { characters: [SC.c5, SC.c6] });
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c5]);
  });

  it('"up to 1": choosing none returns nothing (the draw still happened)', () => {
    const g = cast(LD.multi, { characters: [SC.c3] });
    playCard(g, ME);
    chooseNone(g);
    expect(charIds(g)).toEqual([SC.c3]);
    expect(handIds(g)).toEqual([SC.c2]);
  });

  it('only 1 Character is returned even with several candidates', () => {
    const g = cast(LD.multi, { characters: [SC.c3, SC.c4] });
    playCard(g, ME);
    choose(g, [g.find('p1', 'characters', SC.c3)]);
    expect(charIds(g)).toEqual([SC.c4]);
    expect(decision(g)?.kind).toBe('main');
  });

  it('with no Character on the field the event still resolves (multicoloured: draw only)', () => {
    const g = cast(LD.multi);
    playCard(g, ME);
    expect(handIds(g)).toEqual([SC.c2]);
    expect(decision(g)?.kind).toBe('main');
  });

  it('[Trigger] with a multicoloured Leader: draws 2 cards', () => {
    const g = theirs(
      { life: [ME, ...fillN(PURPLE, 3)], deck: [SC.c2, SC.c3, SC.c4, ...fillN(PURPLE, 12)] },
      {},
      LD.multi,
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(handIds(g)).toEqual([SC.c2, SC.c3].sort());
  });

  it('[Trigger] with a mono-coloured Leader: draws nothing', () => {
    const g = theirs(
      { life: [ME, ...fillN(PURPLE, 3)], deck: [SC.c2, SC.c3, SC.c4, ...fillN(PURPLE, 12)] },
      {},
      LD.blue,
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(handIds(g)).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
  });
});
void accept;
