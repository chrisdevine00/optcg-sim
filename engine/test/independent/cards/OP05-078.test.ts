/**
 * OP05-078 Punk Rotten (Event, Purple, cost 2, Kid Pirates).
 *
 * Card text: "[Main] DON!! −1 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): Up to 1 of your [Kid Pirates] type Leader or Character cards gains +5000 power
 * during this turn. [Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 */
import { describe, expect, it } from 'vitest';
import { attack, endTurn, passBlock } from '../helpers.ts';
import {
  accept,
  act,
  choiceCards,
  choose,
  chooseNone,
  decision,
  donOf,
  fillN,
  LD,
  mine,
  offered,
  payDon,
  playCard,
  SC,
  takeMost,
  theirs,
} from './helpers-op05-ind-g3.ts';
import { PURPLE } from './kit.ts';

const ME = 'OP05-078';
const KID = 'OP05-074';
const cast = (p1: object = {}) =>
  mine(
    { hand: [ME], characters: [KID, SC.c2], costArea: { active: 5, rested: 0 }, ...p1 },
    {},
    LD.kidLeader,
  );

function start(g: ReturnType<typeof cast>) {
  playCard(g, ME);
  if (offered(g, 'p1')) accept(g);
  payDon(g, 1);
}

describe('OP05-078 Punk Rotten', () => {
  it('[Main]: DON!! −1, a Kid Pirates Character gets +5000 (6000 -> 11000)', () => {
    const g = cast();
    start(g);
    choose(g, [g.find('p1', 'characters', KID)]);
    takeMost(g);
    expect(g.power(g.find('p1', 'characters', KID))).toBe(11000);
  });

  it('the Kid Pirates Leader may be chosen (Leader 5000 -> 10000)', () => {
    const g = cast({ life: fillN(PURPLE, 3) });
    start(g);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(10000);
  });

  it('only [Kid Pirates] cards are offered: Leader and Kid, not Sai', () => {
    const g = cast();
    start(g);
    expect(choiceCards(g)).toEqual([LD.kidLeader, KID].sort());
  });

  it('opposing Kid Pirates cards are not offered', () => {
    const g2 = mine(
      { hand: [ME], characters: [KID], costArea: { active: 5, rested: 0 } },
      { characters: [SC.heat] },
      LD.kidLeader,
    );
    start(g2);
    expect(choiceCards(g2)).toEqual([LD.kidLeader, KID].sort());
  });

  it('cost: one DON!! goes back to the DON!! deck (cost 2 rested, 1 returned)', () => {
    const g = cast();
    start(g);
    chooseNone(g);
    const d = donOf(g, 'p1');
    expect(d.active + d.rested).toBe(4);
    expect(d.deck).toBe(6 - 0);
  });

  it('"up to 1": choosing none gives no power', () => {
    const g = cast();
    start(g);
    chooseNone(g);
    expect(g.power(g.find('p1', 'characters', KID))).toBe(6000);
  });

  it('"during this turn": the +5000 is gone next turn', () => {
    const g = cast();
    start(g);
    choose(g, [g.find('p1', 'characters', KID)]);
    takeMost(g);
    endTurn(g);
    expect(g.power(g.find('p1', 'characters', KID))).toBe(6000);
  });

  it('[Trigger]: adds 1 active DON!! from the DON!! deck, no DON!! −1 paid', () => {
    const g = theirs(
      { life: [ME, ...fillN(PURPLE, 3)], costArea: { active: 0, rested: 2 } },
      {},
      LD.kidLeader,
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    takeMost(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 2, deck: 7 });
    expect(decision(g)?.kind).not.toBe('choose');
  });
});
