/**
 * OP01-015 Tony Tony.Chopper (Character, Red, cost 3, 4000, Counter +1000, {Animal}/{Straw Hat Crew}).
 * "[DON!! x1] [When Attacking] You may trash 1 card from your hand: Add up to 1 "Straw Hat Crew"
 * type Character card other than [Tony Tony.Chopper] with a cost of 4 or less from your trash to
 * your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  choiceCards,
  choose,
  chooseNone,
  hand,
  kind,
  myTurn,
  payWith,
  SG,
  side,
  trash,
  accept,
  decline,
  offered,
} from './helpers-op01-ind-g1.ts';

const C = 'OP01-015';
const SHC4 = 'ST01-010'; // Red, cost 4, {Straw Hat Crew}
const SHC3 = 'ST01-008'; // Red, cost 3, {Straw Hat Crew}
const SHC5 = 'OP02-039'; // Green, cost 5, {FILM}/{Straw Hat Crew}
const SHC2 = 'OP02-033'; // Green, cost 2, {FILM}/{Fish-Man}/{Straw Hat Crew}

function game(chopperDon: number, inHand: string[], inTrash: string[]) {
  return myTurn(
    side(SG.redLeader, SG.red1, {
      hand: inHand,
      trash: inTrash,
      characters: [{ card: C, don: chopperDon }] as never,
    }),
    side(SG.blueLeader, SG.blue1),
  );
}

/** Attack the opposing Leader with Chopper, pay with `pay`, then return the engine to the caller. */
function swing(g: ReturnType<typeof game>, pay: string | null) {
  attack(g, g.find('p1', 'characters', C), g.leader('p2'));
  if (pay === null) return;
  if (offered(g, 'p1')) accept(g);
  payWith(g, [g.find('p1', 'hand', pay)]);
}

describe('OP01-015 Chopper: [DON!! x1] [When Attacking] trash 1 hand card: add a {Straw Hat Crew} Character from trash', () => {
  it('trashes a hand card and adds a cost 4 {Straw Hat Crew} Character from the trash (boundary)', () => {
    const g = game(1, [SG.red1], [SHC4]);
    swing(g, SG.red1);
    choose(g, [g.find('p1', 'trash', SHC4)]);
    expect(hand(g, 'p1')).toEqual([SHC4]);
    expect(trash(g, 'p1')).toEqual([SG.red1]);
  });

  it('a cost 5 {Straw Hat Crew} Character is not offered', () => {
    const g = game(1, [SG.red1], [SHC5, SHC2]);
    swing(g, SG.red1);
    expect(choiceCards(g)).toEqual([SHC2]);
  });

  it('a Character without the {Straw Hat Crew} type (Marco) is not offered', () => {
    const g = game(1, [SG.red1], [SG.red3, SHC3]);
    swing(g, SG.red1);
    expect(choiceCards(g)).toEqual([SHC3]);
  });

  it('another [Tony Tony.Chopper] in the trash is not offered', () => {
    const g = game(1, [SG.red1], [C, SHC3]);
    swing(g, SG.red1);
    expect(choiceCards(g)).toEqual([SHC3]);
  });

  it('a {Straw Hat Crew} Event in the trash is not offered (Character cards only)', () => {
    const g = game(1, [SG.red1], ['ST01-016', SHC3]); // ST01-016 is a Red {Straw Hat Crew} Event
    swing(g, SG.red1);
    expect(choiceCards(g)).toEqual([SHC3]);
  });

  it('without a DON!! card on Chopper nothing happens when it attacks', () => {
    const g = game(0, [SG.red1], [SHC4]);
    swing(g, null);
    expect(kind(g)).toBe('block');
    expect(hand(g, 'p1')).toEqual([SG.red1]);
    expect(trash(g, 'p1')).toEqual([SHC4]);
  });

  it('"you may": declining the cost trashes nothing and adds nothing', () => {
    const g = game(1, [SG.red1], [SHC4]);
    attack(g, g.find('p1', 'characters', C), g.leader('p2'));
    if (offered(g, 'p1')) decline(g);
    expect(hand(g, 'p1')).toEqual([SG.red1]);
    expect(trash(g, 'p1')).toEqual([SHC4]);
  });

  it('"up to 1": after paying, choosing none adds nothing (the cost stays paid)', () => {
    const g = game(1, [SG.red1], [SHC4]);
    swing(g, SG.red1);
    chooseNone(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1').sort()).toEqual([SG.red1, SHC4].sort());
  });

  it('with an empty hand the cost cannot be paid: nothing is added', () => {
    const g = game(1, [], [SHC4]);
    attack(g, g.find('p1', 'characters', C), g.leader('p2'));
    if (offered(g, 'p1')) decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([SHC4]);
  });

  it('only 1 card is added even when several qualify', () => {
    const g = game(1, [SG.red1], [SHC4, SHC3, SHC2]);
    swing(g, SG.red1);
    choose(g, [g.find('p1', 'trash', SHC3)]);
    expect(hand(g, 'p1')).toEqual([SHC3]);
  });

  it('the card trashed as the cost is already in the trash when the effect looks: a {Straw Hat Crew} cost 3 card can be paid and taken back', () => {
    const g = game(1, [SHC3], []);
    swing(g, SHC3);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'trash', SHC3)]);
    expect(hand(g, 'p1')).toEqual([SHC3]);
  });
});
