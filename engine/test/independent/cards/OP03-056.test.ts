/**
 * OP03-056 Sanji's Pilaf (Blue Event, cost 3, {East Blue}).
 * "[Main] Draw 2 cards."
 * "[Trigger] Activate this card's [Main] effect."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  canCounterWith,
  deckIds,
  decision,
  donOf,
  fillN,
  handIds,
  kind,
  LD,
  mine,
  oppAttackLeader,
  pass,
  playCard,
  SC,
  theirs,
  trashIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-056';
const deck = [SC.c5, SC.c4, SC.c3, ...fillN(SC.blueFill, 12)];
const game = (extra: Parameters<typeof mine>[0] = {}) =>
  mine({ hand: [ME], deck, ...extra }, {}, LD.blue, SC.blueFill);

describe("OP03-056 Sanji's Pilaf", () => {
  it('[Main] draws 2 cards: the top two of my deck', () => {
    const g = game();
    playCard(g, ME);
    expect(handIds(g)).toEqual([SC.c4, SC.c5].sort());
    expect(deckIds(g)).toHaveLength(13);
    expect(deckIds(g)[0]).toBe(SC.c3);
  });

  it('draws exactly 2, not 1 or 3', () => {
    const g = game();
    playCard(g, ME);
    expect(handIds(g)).toHaveLength(2);
  });

  it('costs 3 DON!!: three are rested', () => {
    const g = game();
    playCard(g, ME);
    expect(donOf(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
  });

  it('the Event is trashed after use', () => {
    const g = game();
    playCard(g, ME);
    expect(trashIds(g)).toEqual([ME]);
    expect(kind(g)).toBe('main');
  });

  it('with only 2 active DON!! it cannot be played', () => {
    const g = game({ costArea: { active: 2, rested: 0 } });
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', ME)),
    ).toBe(false);
  });

  it('with exactly 3 active DON!! it can be played', () => {
    const g = game({ costArea: { active: 3, rested: 0 } });
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', ME)),
    ).toBe(true);
  });

  it('the opponent draws nothing', () => {
    const g = game();
    playCard(g, ME);
    expect(handIds(g, 'p2')).toEqual([]);
  });

  it('it has no [Counter]: it cannot be used in the Counter Step', () => {
    const g = theirs({ hand: [ME], deck }, {}, LD.blue, SC.blueFill);
    oppAttackLeader(g);
    act(g, { type: 'block', blocker: null });
    expect(canCounterWith(g, g.find('p1', 'hand', ME))).toBe(false);
  });
});

describe("OP03-056 Sanji's Pilaf [Trigger]", () => {
  const trig = () =>
    theirs({ life: [ME, SC.blueFill, SC.blueFill, SC.blueFill], deck }, {}, LD.blue, SC.blueFill);

  it('activating the Trigger draws 2 cards', () => {
    const g = trig();
    oppAttackLeader(g);
    pass(g);
    act(g, { type: 'trigger', activate: true });
    expect(handIds(g)).toEqual([SC.c4, SC.c5].sort());
    expect(deckIds(g)).toHaveLength(13);
    expect(trashIds(g)).toEqual([ME]);
  });

  it('not activating it: the Event is added to my hand and nothing is drawn', () => {
    const g = trig();
    oppAttackLeader(g);
    pass(g);
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g)).toEqual([ME]);
    expect(deckIds(g)).toHaveLength(15);
    expect(decision(g)?.kind).toBe('main');
  });
});
