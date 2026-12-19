/**
 * OP03-054 Usopp's Rubber Band of Doom!!! (Blue Event, cost 1, {Straw Hat Crew}/{East Blue}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then, you
 * may trash 1 card from the top of your deck."
 * "[Trigger] Draw 1 card and you may trash 1 card from the top of your deck."
 * Q&A: the Counter may be used for +2000 and the trash declined; the Trigger's draw is mandatory once
 * activated, and only the trash is optional.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  canCounterWith,
  charIds,
  chooseIfAsked,
  decision,
  decline,
  deckIds,
  donOf,
  fillN,
  handIds,
  kind,
  LD,
  offered,
  oppAttackLeader,
  SC,
  takeDamage,
  theirs,
  trashIds,
  lifeIds,
  mine,
  pass,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-054';
const deck = [SC.c5, SC.c4, ...fillN(SC.blueFill, 13)];
const game = (extra: Parameters<typeof theirs>[0] = {}) =>
  theirs({ hand: [ME], deck, ...extra }, {}, LD.blue, SC.blueFill);

/** Opponent's Leader attacks mine, no block: the Counter Step is pending. */
function counterStep(g: ReturnType<typeof game>) {
  oppAttackLeader(g);
  act(g, { type: 'block', blocker: null });
}
function useEvent(g: ReturnType<typeof game>) {
  const a = g.legal().find((x) => x.type === 'activate' && x.card === g.find('p1', 'hand', ME));
  expect(a).toBeDefined();
  g.act(a!);
}

describe("OP03-054 Usopp's Rubber Band of Doom!!! [Counter]", () => {
  it('+2000 to my Leader during the battle: 5000 becomes 7000 and the 5000 attack misses', () => {
    const g = game();
    counterStep(g);
    useEvent(g);
    chooseIfAsked(g, [g.leader('p1')]);
    if (offered(g, 'p1')) decline(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    act(g, { type: 'endCounter' });
    expect(lifeIds(g)).toHaveLength(4);
  });

  it('without the Counter the same 5000 attack hits the 5000 Leader', () => {
    const g = game();
    counterStep(g);
    act(g, { type: 'endCounter' });
    takeDamage(g);
    expect(lifeIds(g)).toHaveLength(3);
  });

  it('the +2000 can go to a Character instead of the Leader', () => {
    const g = game({ characters: [SC.c1] });
    counterStep(g);
    useEvent(g);
    chooseIfAsked(g, [g.find('p1', 'characters', SC.c1)]);
    if (offered(g, 'p1')) decline(g);
    expect(g.power(g.find('p1', 'characters', SC.c1))).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"you may trash": accepting trashes the top card of my deck (Q&A: optional)', () => {
    const g = game();
    counterStep(g);
    useEvent(g);
    chooseIfAsked(g, [g.leader('p1')]);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(trashIds(g)).toContain(SC.c5);
    expect(deckIds(g)).toHaveLength(14);
    expect(deckIds(g)[0]).toBe(SC.c4);
  });

  it('Q&A: +2000 power and choose not to trash: the Leader still gets +2000, the deck is untouched', () => {
    const g = game();
    counterStep(g);
    useEvent(g);
    chooseIfAsked(g, [g.leader('p1')]);
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(deckIds(g)).toHaveLength(15);
    expect(trashIds(g)).toEqual([ME]);
  });

  it('the Event costs 1 DON!!: one active DON!! is rested', () => {
    const g = game();
    counterStep(g);
    useEvent(g);
    chooseIfAsked(g, [g.leader('p1')]);
    if (offered(g, 'p1')) decline(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 1 });
  });

  it('the +2000 lasts only for the battle: after it the Leader is back to 5000', () => {
    const g = game();
    counterStep(g);
    useEvent(g);
    chooseIfAsked(g, [g.leader('p1')]);
    if (offered(g, 'p1')) decline(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('it is a Counter: it is not offered in the Counter Step with no DON!! to pay', () => {
    const g = game({ costArea: { active: 0, rested: 0 } });
    counterStep(g);
    expect(canCounterWith(g, g.find('p1', 'hand', ME))).toBe(false);
  });

  it('it cannot be played from hand in my Main Phase (a [Counter] Event only)', () => {
    const g = mine({ hand: [ME], deck }, {}, LD.blue, SC.blueFill);
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', ME)),
    ).toBe(false);
    expect(charIds(g)).toEqual([]);
  });
});

describe("OP03-054 Usopp's Rubber Band of Doom!!! [Trigger]", () => {
  const triggerGame = () =>
    theirs({ life: [ME, ...fillN(SC.blueFill, 3)], deck }, {}, LD.blue, SC.blueFill);

  /** The opponent's Leader hits my Leader (5000 vs 5000); the revealed Life card is the Event. */
  function reveal(g: ReturnType<typeof triggerGame>) {
    oppAttackLeader(g);
    pass(g);
  }

  it('activating draws 1 card, then offers the optional trash of the top card', () => {
    const g = triggerGame();
    reveal(g);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(handIds(g)).toEqual([SC.c5]);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(trashIds(g)).toContain(SC.c4);
    expect(deckIds(g)).toHaveLength(13);
  });

  it('Q&A: the draw is not optional once the Trigger is activated; declining the trash still keeps the draw', () => {
    const g = triggerGame();
    reveal(g);
    act(g, { type: 'trigger', activate: true });
    expect(handIds(g)).toEqual([SC.c5]);
    decline(g);
    expect(handIds(g)).toEqual([SC.c5]);
    expect(deckIds(g)).toHaveLength(14);
    expect(trashIds(g)).toEqual([ME]);
  });

  it('not activating the Trigger: the Event goes to my hand, no draw', () => {
    const g = triggerGame();
    reveal(g);
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g)).toEqual([ME]);
    expect(deckIds(g)).toHaveLength(15);
    expect(decision(g)?.kind).toBe('main');
  });
});
