/**
 * OP03-055 Gum-Gum Giant Gavel (Blue Event, cost 1, {Straw Hat Crew}/{East Blue}).
 * "[Counter] You may trash 1 card from your hand: Up to 1 of your Leader gains +4000 power during this
 * battle. Then, you may trash 2 cards from the top of your deck."
 * "[Trigger] Return up to 1 Character with a cost of 4 or less to the owner's hand."
 * Q&A: the Counter may give +4000 and the 2-card trash may be declined.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  canCounterWith,
  charIds,
  choiceCards,
  choose,
  choices,
  chooseNone,
  chooseIfAsked,
  decision,
  deckIds,
  decline,
  fillN,
  handIds,
  kind,
  LD,
  offered,
  oppAttackLeader,
  pass,
  payWith,
  SC,
  theirs,
  trashIds,
  lifeIds,
  canFinish,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-055';
const deck = [SC.c5, SC.c4, SC.c3, ...fillN(SC.blueFill, 12)];
const game = (extra: Parameters<typeof theirs>[0] = {}, opp: Parameters<typeof theirs>[1] = {}) =>
  theirs({ hand: [ME, SC.c1], deck, ...extra }, opp, LD.blue, SC.blueFill);

function counterStep(g: ReturnType<typeof game>) {
  oppAttackLeader(g);
  act(g, { type: 'block', blocker: null });
}
function activateEvent(g: ReturnType<typeof game>) {
  const a = g.legal().find((x) => x.type === 'activate' && x.card === g.find('p1', 'hand', ME));
  expect(a).toBeDefined();
  g.act(a!);
}
/** Pay the cost with the Komachiyo in hand and choose the Leader; stops before the deck-trash question. */
function payAndTarget(g: ReturnType<typeof game>) {
  accept(g);
  payWith(g, [g.find('p1', 'hand', SC.c1)]);
  chooseIfAsked(g, [g.leader('p1')]);
}

describe('OP03-055 Gum-Gum Giant Gavel [Counter]', () => {
  it('trash 1 card from hand: my Leader gets +4000 (5000 to 9000) and the 5000 attack misses', () => {
    const g = game();
    counterStep(g);
    activateEvent(g);
    payAndTarget(g);
    if (offered(g, 'p1')) decline(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(trashIds(g)).toContain(SC.c1);
    act(g, { type: 'endCounter' });
    expect(lifeIds(g)).toHaveLength(4);
  });

  it('the card trashed as the cost is the one I picked, from my hand', () => {
    const g = game({ hand: [ME, SC.c1, SC.c2] });
    counterStep(g);
    activateEvent(g);
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c2)]);
    chooseIfAsked(g, [g.leader('p1')]);
    if (offered(g, 'p1')) decline(g);
    expect(handIds(g)).toEqual([SC.c1]);
    expect(trashIds(g)).toContain(SC.c2);
  });

  it('"you may": declining the cost gives no +4000 and trashes nothing', () => {
    const g = game();
    counterStep(g);
    activateEvent(g);
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(handIds(g)).toEqual([SC.c1]);
    expect(deckIds(g)).toHaveLength(15);
  });

  it('with no other card in hand the cost cannot be paid: no +4000', () => {
    const g = game({ hand: [ME] });
    counterStep(g);
    activateEvent(g);
    if (kind(g) === 'optional')
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    if (kind(g) === 'optional') decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('then "you may trash 2 cards from the top": accepting trashes exactly the top 2', () => {
    const g = game();
    counterStep(g);
    activateEvent(g);
    payAndTarget(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(trashIds(g)).toEqual(expect.arrayContaining([SC.c5, SC.c4, SC.c1, ME]));
    expect(deckIds(g)).toHaveLength(13);
    expect(deckIds(g)[0]).toBe(SC.c3);
  });

  it('Q&A: +4000 and choose not to trash 2 cards: the Leader keeps +4000 and the deck is untouched', () => {
    const g = game();
    counterStep(g);
    activateEvent(g);
    payAndTarget(g);
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(deckIds(g)).toHaveLength(15);
  });

  it('"Leader" only: a Character of mine is never offered as the target', () => {
    const g = game({ characters: [SC.c2] });
    counterStep(g);
    activateEvent(g);
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c1)]);
    if (kind(g) === 'choose') {
      expect(choices(g)).not.toContain(g.find('p1', 'characters', SC.c2));
      choose(g, [g.leader('p1')]);
    }
    if (offered(g, 'p1')) decline(g);
    expect(g.power(g.find('p1', 'characters', SC.c2))).toBe(4000);
  });

  it('the +4000 lasts only for the battle', () => {
    const g = game();
    counterStep(g);
    activateEvent(g);
    payAndTarget(g);
    if (offered(g, 'p1')) decline(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with no DON!! to pay the cost 1 it is not offered in the Counter Step', () => {
    const g = game({ costArea: { active: 0, rested: 0 } });
    counterStep(g);
    expect(canCounterWith(g, g.find('p1', 'hand', ME))).toBe(false);
  });
});

describe('OP03-055 Gum-Gum Giant Gavel [Trigger]', () => {
  const trig = (opp: string[], mine: string[] = []) =>
    theirs(
      { life: [ME, ...fillN(SC.blueFill, 3)], characters: mine, deck },
      { characters: opp },
      LD.blue,
      SC.blueFill,
    );
  function reveal(g: ReturnType<typeof trig>) {
    oppAttackLeader(g);
    pass(g);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
  }

  it("returns a Character with cost 4 or less (cost 4 is the limit) to its owner's hand", () => {
    const g = trig([SC.c4]);
    reveal(g);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(charIds(g, 'p2')).toEqual([]);
    expect(handIds(g, 'p2')).toEqual([SC.c4]);
  });

  it('a cost 5 Character is not offered', () => {
    const g = trig([SC.c5, SC.c2]);
    reveal(g);
    expect(choiceCards(g)).toEqual([SC.c2]);
    chooseNone(g);
    expect(charIds(g, 'p2').sort()).toEqual([SC.c2, SC.c5].sort());
  });

  it('may also return my own Character, which goes to my hand', () => {
    const g = trig([], [SC.c3]);
    reveal(g);
    expect(canFinish(g)).toBe(true);
    choose(g, [g.find('p1', 'characters', SC.c3)]);
    expect(handIds(g)).toContain(SC.c3);
    expect(charIds(g)).toEqual([]);
  });

  it('"up to 1": with two valid targets only one is returned', () => {
    const g = trig([SC.c4, SC.c3]);
    reveal(g);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(charIds(g, 'p2')).toEqual([SC.c3]);
    expect(decision(g)?.kind).toBe('main');
  });
});
