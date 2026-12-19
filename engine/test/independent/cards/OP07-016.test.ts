/**
 * OP07-016 Galaxy Wink (Event, Red, cost 1, type Revolutionary Army).
 *
 * Card text (cards/data):
 *   effectText: "[Main] Up to 1 of your [Revolutionary Army] type Characters gains +2000 power
 *     during this turn. Then, give up to 1 of your opponent's Characters −1000 power during this turn."
 *   triggerText: "Activate this card's [Main] effect."
 *
 * Rules relied on: "up to 1" (may be none) for each half; a type match is exact (CR 2-4-3); the
 * second sentence does not depend on the first finding a target; RL-09; RL-25 ([Trigger] activates
 * the [Main] without paying the cost).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, endTurn, fill, passBlock } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  game,
  kind,
  LEAD,
  RED,
  SC,
  settleYes,
  side,
  sortedIds,
  theirTurn,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-016';

function setup() {
  return game(
    {
      hand: [ME],
      costArea: { active: 1, rested: 0 },
      characters: [SC.raC2, SC.c1p3],
    },
    { characters: [SC.c3p5] },
  );
}

function cast(g: ReturnType<typeof setup>) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', ME) });
}

describe('OP07-016 Galaxy Wink: [Main] +2000 to a Revolutionary Army Character, then −1000 to an opposing one', () => {
  it('happy path: Koala 4000 → 6000 and the opposing Marco 5000 → 4000; the Event is trashed', () => {
    const g = setup();
    cast(g);
    const koala = g.find('p1', 'characters', SC.raC2);
    choose(g, [koala]);
    const marco = g.find('p2', 'characters', SC.c3p5);
    choose(g, [marco]);
    expect(g.power(koala)).toBe(6000);
    expect(g.power(marco)).toBe(4000);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });

  it('first target: only my Revolutionary Army type Characters (not other types, not my Leader)', () => {
    const g = setup();
    cast(g);
    expect(choiceCards(g)).toEqual([SC.raC2]);
  });

  it('second target: only the opponent’s Characters', () => {
    const g = setup();
    cast(g);
    choose(g, [g.find('p1', 'characters', SC.raC2)]);
    expect(choiceCards(g)).toEqual([SC.c3p5]);
  });

  it('"up to 1" for the first half: choosing none still allows the −1000 on the second half', () => {
    const g = setup();
    cast(g);
    chooseNone(g);
    const marco = g.find('p2', 'characters', SC.c3p5);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(4000);
    expect(g.power(g.find('p1', 'characters', SC.raC2))).toBe(4000);
  });

  it('"up to 1" for the second half: choosing none leaves the opponent untouched but keeps the +2000', () => {
    const g = setup();
    cast(g);
    const koala = g.find('p1', 'characters', SC.raC2);
    choose(g, [koala]);
    chooseNone(g);
    expect(g.power(koala)).toBe(6000);
    expect(g.power(g.find('p2', 'characters', SC.c3p5))).toBe(5000);
  });

  it('with no Revolutionary Army Character the first half does nothing; the second half still works', () => {
    const g = game(
      { hand: [ME], costArea: { active: 1, rested: 0 }, characters: [SC.c1p3] },
      { characters: [SC.c3p5] },
    );
    cast(g);
    if (choiceCards(g).includes(SC.c3p5) === false && kind(g) === 'choose') chooseNone(g);
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'characters', SC.c3p5)]);
    expect(g.power(g.find('p2', 'characters', SC.c3p5))).toBe(4000);
  });

  it('"during this turn": both changes end with the turn', () => {
    const g = setup();
    cast(g);
    const koala = g.find('p1', 'characters', SC.raC2);
    const marco = g.find('p2', 'characters', SC.c3p5);
    choose(g, [koala]);
    choose(g, [marco]);
    endTurn(g);
    expect(g.power(koala)).toBe(4000);
    expect(g.power(marco)).toBe(5000);
  });

  it('the cost is 1: it cannot be played with no active DON!!', () => {
    const g = game({ hand: [ME], costArea: { active: 0, rested: 1 } });
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', ME)),
    ).toBe(false);
  });
});

describe('OP07-016 Galaxy Wink: [Trigger] activate this card’s [Main] effect', () => {
  it('RL-25: from Life, the [Trigger] gives +2000 and −1000 at no cost; the Event is trashed', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, {
        life: [ME, ...fill(RED, 3)],
        characters: [SC.raC2],
        costArea: { active: 0, rested: 0 },
      }),
      side(LEAD.luffy, RED, { characters: [{ card: SC.c3p5, rested: true }] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p1', 'characters', SC.raC2)]);
    choose(g, [g.find('p2', 'characters', SC.c3p5)]);
    settleYes(g, 'p1');
    expect(g.power(g.find('p1', 'characters', SC.raC2))).toBe(6000);
    expect(g.power(g.find('p2', 'characters', SC.c3p5))).toBe(4000);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });
});
