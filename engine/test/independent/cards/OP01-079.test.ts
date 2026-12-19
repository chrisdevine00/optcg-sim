/**
 * OP01-079 Ms. All Sunday (Blue Character, cost 3, 1000, Counter +1000, {Baroque Works}).
 * Card text: "[Blocker] [On K.O.] If your Leader has the "Baroque Works" type, add up to 1 Event from
 * your trash to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  C4,
  choose,
  chooseNone,
  endBattle,
  hand,
  kind,
  L4,
  offered,
  playFromHand,
  pos,
  S4,
  trash,
  VN,
} from './helpers-op01-ind-g4.ts';

const U = C4.sunday;
const EV1 = C4.agents;
const EV2 = S4.otherEvent;

/** Sunday blocks p2's 4000 Character with 1000 power, and is K.O.’d. */
function sundayDies(leader: string, p1trash: string[]) {
  const g = pos({ leader, characters: [U], trash: p1trash }, { characters: [VN.c2] }, 'p2');
  attack(g, at(g, 'p2', 'characters', VN.c2), g.leader('p1'));
  act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
  endBattle(g);
  return g;
}

describe('OP01-079 Ms. All Sunday', () => {
  it('[Blocker]: redirects an attack on the Leader to itself', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
    endBattle(g);
    expect(g.life('p1')).toBe(3);
  });

  it('[On K.O.] with a {Baroque Works} Leader: adds an Event from the trash to the hand', () => {
    const g = sundayDies(L4.croc, [EV1, VN.c1]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'trash', EV1)]);
    expect(hand(g, 'p1')).toEqual([EV1]);
    expect(trash(g, 'p1').sort()).toEqual([U, VN.c1].sort());
  });

  it('only Events are offered: Characters in the trash are not', () => {
    const g = sundayDies(L4.croc, [VN.c1, EV1, VN.c3, EV2]);
    expect(offered(g)).toEqual([EV1, EV2].sort());
  });

  it('any Event qualifies, not only {Baroque Works} Events', () => {
    const g = sundayDies(L4.croc, [EV2]);
    choose(g, [at(g, 'p1', 'trash', EV2)]);
    expect(hand(g, 'p1')).toEqual([EV2]);
  });

  it('"up to 1": adds at most one Event when there are two', () => {
    const g = sundayDies(L4.croc, [EV1, EV2]);
    choose(g, [at(g, 'p1', 'trash', EV1)]);
    expect(hand(g, 'p1')).toEqual([EV1]);
    expect(trash(g, 'p1')).toContain(EV2);
  });

  it('"up to 1": may add nothing', () => {
    const g = sundayDies(L4.croc, [EV1]);
    chooseNone(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toContain(EV1);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('with a Leader that is not {Baroque Works}: nothing is offered and the Event stays in the trash', () => {
    const g = sundayDies(L4.luffy, [EV1]);
    expect(kind(g)).not.toBe('choose');
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toContain(EV1);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('with no Event in the trash nothing is added', () => {
    const g = sundayDies(L4.croc, [VN.c1, VN.c3]);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the opponent’s trash is not a source', () => {
    const g = pos(
      { leader: L4.croc, characters: [U] },
      { characters: [VN.c2], trash: [EV1] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c2), g.leader('p1'));
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
    endBattle(g);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([EV1]);
  });

  it('not K.O.’d (placed at the bottom of the deck by Mihawk): [On K.O.] does not activate', () => {
    const g = pos({ leader: L4.croc, characters: [U], trash: [EV1] }, { hand: [S4.mihawk] }, 'p2');
    playFromHand(g, S4.mihawk);
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([EV1]);
  });
});
