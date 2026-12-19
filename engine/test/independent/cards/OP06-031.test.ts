/**
 * OP06-031 Hatchan (Character, Green, cost 4, 5000, Counter +1000, types Fish-Man / Former Arlong Pirates).
 *
 * Card text: no effect text; "[Trigger] Play up to 1 [Fish-Man] or [Merfolk] type Character card
 * with a cost of 3 or less from your hand."
 *
 * Rules: a [Trigger] is used only when the Life card is taken as damage (CR 10-2-3); "up to 1"
 * (CR 8-4-4-1); the types are exact type matches; the card comes from hand.
 * Scenery: ST03-006 Fish-Man cost 2, OP03-007 Fish-Man cost 3, OP03-101 Merfolk cost 1,
 * OP03-111 Merfolk cost 3, OP06-034 Hyouzou Fish-Man cost 4, OP01-023 Marco cost 3 (no type match).
 */
import { describe, expect, it } from 'vitest';
import { act, decision } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import {
  attackLeader,
  charsOf,
  endCounter,
  handOf,
  SC,
  side,
  theirTurn,
  trashOf,
} from './helpers-op06-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const HATCHAN = 'OP06-031';
const HYOUZOU = 'OP06-034';

/** p2 attacks p1's Leader; p1's top Life card is Hatchan. Stops at the [Trigger] decision. */
function game(hand: string[], p1 = {}) {
  const g = theirTurn(
    side(SC.luffy, SC.sunny, {
      life: [HATCHAN, SC.sunny, SC.sunny, SC.sunny],
      hand,
      ...p1,
    }),
    side(SC.croc, SC.c1, { characters: [SC.c4] }),
  );
  attackLeader(g, g.find('p2', 'characters', SC.c4));
  endCounter(g);
  return g;
}

const use = (g: TestGame) => act(g, { type: 'trigger', activate: true });

describe('OP06-031 Hatchan: [Trigger] play up to 1 [Fish-Man] or [Merfolk] Character with cost 3 or less from hand', () => {
  it('the damage offers the [Trigger] to the defender', () => {
    const g = game([SC.fish3]);
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
  });

  it('happy path: a cost-3 Fish-Man in hand is played', () => {
    const g = game([SC.fish3]);
    use(g);
    choose(g, [g.find('p1', 'hand', SC.fish3)]);
    expect(charsOf(g)).toEqual([SC.fish3]);
    expect(handOf(g)).not.toContain(SC.fish3);
  });

  it('a [Merfolk] Character with cost 3 is also eligible', () => {
    const g = game([SC.merfolk3, SC.fish2]);
    use(g);
    expect(choiceCards(g)).toEqual([SC.fish2, SC.merfolk3].sort());
    choose(g, [g.find('p1', 'hand', SC.merfolk3)]);
    expect(charsOf(g)).toEqual([SC.merfolk3]);
  });

  it('"3 or less" includes costs 1 and 2', () => {
    const g = game([SC.merfolk1, SC.fish2, SC.fish3]);
    use(g);
    expect(choiceCards(g)).toEqual([SC.merfolk1, SC.fish2, SC.fish3].sort());
    chooseNone(g);
  });

  it('a cost-4 Fish-Man is not eligible', () => {
    const g = game([HYOUZOU, SC.fish2]);
    use(g);
    expect(choiceCards(g)).toEqual([SC.fish2]);
    chooseNone(g);
  });

  it('a Character with neither type is not eligible even at cost 3', () => {
    const g = game([SC.c3]);
    use(g);
    expect(choiceCards(g)).toEqual([]);
    expect(charsOf(g)).toEqual([]);
  });

  it('"up to 1": choosing none plays nothing and the cards stay in hand', () => {
    const g = game([SC.fish3]);
    use(g);
    chooseNone(g);
    expect(charsOf(g)).toEqual([]);
    expect(handOf(g)).toContain(SC.fish3);
  });

  it('only 1 Character is played even when two are eligible', () => {
    const g = game([SC.fish3, SC.fish2, SC.merfolk1]);
    use(g);
    choose(g, [g.find('p1', 'hand', SC.fish2)]);
    expect(charsOf(g)).toHaveLength(1);
    expect(handOf(g)).toEqual([SC.fish3, SC.merfolk1].sort());
  });

  it('not activating the [Trigger] plays nothing and Hatchan goes to hand', () => {
    const g = game([SC.fish3]);
    act(g, { type: 'trigger', activate: false });
    expect(charsOf(g)).toEqual([]);
    expect(handOf(g)).toContain(HATCHAN);
  });

  it('after the [Trigger] resolves Hatchan is in the trash, not in hand or on the field', () => {
    const g = game([SC.fish3]);
    use(g);
    chooseNone(g);
    expect(trashOf(g)).toContain(HATCHAN);
    expect(handOf(g)).not.toContain(HATCHAN);
    expect(kind(g)).not.toBe('trigger');
  });
});
