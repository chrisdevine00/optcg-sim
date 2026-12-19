/**
 * OP07-036 Demonic Aura Nine-Sword Style Asura Demon Nine Flash (Event, Green, cost 2, Straw Hat Crew / Supernovas).
 *
 * Card text (cards/data):
 *   effectText: "[Main] Up to 1 of your Leader or Character cards gains +3000 power during this
 *     turn. Then, you may rest 1 of your Characters with a cost of 3 or more. If you do, rest up to
 *     1 of your opponent's Characters with a cost of 5 or less."
 *   triggerText: "Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 *
 * Rules relied on: "up to 1" (may be none) for the boost; "you may ... If you do" (the second rest
 * happens only if the first was done, CR 8-3); only an active Character can be rested; inclusive
 * cost limits; RL-09; RL-25 ([Trigger] has no cost beyond its own text).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, endTurn, fill, passBlock } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseIfAsked,
  chooseNone,
  decline,
  game,
  kind,
  LEAD,
  offered,
  RED,
  SC,
  settleYes,
  side,
  sortedIds,
  theirTurn,
} from './helpers-op07-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP07-036';

function setup(
  mine: (string | { card: string; rested?: boolean })[] = [SC.c3p5, SC.c1p3],
  theirs: (string | { card: string; rested?: boolean })[] = [SC.c5p7, SC.c6p8],
) {
  return game(
    { hand: [ME], costArea: { active: 2, rested: 0 }, characters: mine },
    { characters: theirs },
  );
}

function cast(g: TestGame) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', ME) });
}

describe('OP07-036 Asura Demon Nine Flash: [Main] +3000, then may rest 1 own Character (cost ≥3): rest an opposing Character (cost ≤5)', () => {
  it('happy path: Leader +3000; Marco is rested; the opposing cost-5 Kingdew is rested', () => {
    const g = setup();
    cast(g);
    choose(g, [g.leader('p1')]);
    accept(g);
    const marco = g.find('p1', 'characters', SC.c3p5);
    chooseIfAsked(g, [marco]); // the only Character with cost 3+ may be taken without a question
    const kingdew = g.find('p2', 'characters', SC.c5p7);
    choose(g, [kingdew]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(g.card(marco).rested).toBe(true);
    expect(g.card(kingdew).rested).toBe(true);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });

  it('the +3000 target may be any Leader or Character of mine', () => {
    const g = setup();
    cast(g);
    expect(choiceCards(g)).toEqual([LEAD.luffy, SC.c3p5, SC.c1p3].sort());
    const k = g.find('p1', 'characters', SC.c1p3);
    choose(g, [k]);
    expect(g.power(k)).toBe(6000);
  });

  it('the Character to rest must have cost 3 or more (Komachiyo cost 1 is not offered)', () => {
    const g = setup([SC.c3p5, SC.c4p6, SC.c1p3]);
    cast(g);
    choose(g, [g.leader('p1')]);
    accept(g);
    expect(choiceCards(g)).toEqual([SC.c3p5, SC.c4p6].sort());
  });

  it('the opposing target must have cost 5 or less: cost 5 offered, cost 6 not', () => {
    const g = setup();
    cast(g);
    choose(g, [g.leader('p1')]);
    accept(g);
    chooseIfAsked(g, [g.find('p1', 'characters', SC.c3p5)]);
    expect(choiceCards(g)).toEqual([SC.c5p7]);
  });

  it('"you may": declining the rest means no opposing Character is rested; the +3000 stays', () => {
    const g = setup();
    cast(g);
    choose(g, [g.leader('p1')]);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(g.card(g.find('p2', 'characters', SC.c5p7)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', SC.c3p5)).rested).toBe(false);
  });

  it('"If you do": with no Character of cost 3 or more to rest, the opposing Character is not rested', () => {
    const g = setup([SC.c1p3]);
    cast(g);
    choose(g, [g.leader('p1')]);
    if (kind(g) === 'optional') {
      if (offered(g, 'p1')) accept(g);
    }
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.card(g.find('p2', 'characters', SC.c5p7)).rested).toBe(false);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('the +3000 may go on the very Character that is then rested (it stays 8000)', () => {
    const g = setup();
    cast(g);
    const marco = g.find('p1', 'characters', SC.c3p5);
    choose(g, [marco]);
    accept(g);
    chooseIfAsked(g, [marco]);
    choose(g, [g.find('p2', 'characters', SC.c5p7)]);
    expect(g.power(marco)).toBe(8000);
    expect(g.card(marco).rested).toBe(true);
  });

  it('"up to 1": the +3000 may be skipped; the rest part is still available', () => {
    const g = setup();
    cast(g);
    chooseNone(g);
    if (offered(g, 'p1')) accept(g);
    chooseIfAsked(g, [g.find('p1', 'characters', SC.c3p5)]);
    choose(g, [g.find('p2', 'characters', SC.c5p7)]);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.card(g.find('p2', 'characters', SC.c5p7)).rested).toBe(true);
  });

  it('"up to 1" for the opposing rest: choosing none keeps their Characters active (my Character is still rested)', () => {
    const g = setup();
    cast(g);
    choose(g, [g.leader('p1')]);
    accept(g);
    chooseIfAsked(g, [g.find('p1', 'characters', SC.c3p5)]);
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', SC.c3p5)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', SC.c5p7)).rested).toBe(false);
  });

  it('an already-rested Character of mine cannot be chosen to be rested again', () => {
    const g = setup([{ card: SC.c3p5, rested: true }]);
    cast(g);
    choose(g, [g.leader('p1')]);
    if (offered(g, 'p1')) accept(g);
    expect(choiceCards(g)).not.toContain(SC.c3p5);
  });

  it('"during this turn": the +3000 is gone next turn', () => {
    const g = setup();
    cast(g);
    choose(g, [g.leader('p1')]);
    decline(g);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});

describe('OP07-036 Asura Demon Nine Flash: [Trigger] rest up to 1 opposing Character (cost ≤4)', () => {
  it('from Life: rests a cost-4 Character; a cost-5 Character is not offered', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { life: [ME, ...fill(RED, 3)] }),
      side(LEAD.luffy, RED, { characters: [SC.c4p6, SC.c5p7] }),
    );
    attack(g, g.find('p2', 'characters', SC.c4p6), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g)).toEqual([SC.c4p6]);
    choose(g, [g.find('p2', 'characters', SC.c4p6)]);
    settleYes(g, 'p1');
    expect(g.card(g.find('p2', 'characters', SC.c4p6)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', SC.c5p7)).rested).toBe(false);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });
});
