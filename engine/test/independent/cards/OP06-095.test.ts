/**
 * OP06-095 Shadows Asgard (Black Event, cost 2, {Seven Warlords}/{Thriller Bark Pirates}).
 * Text: "[Main] / [Counter] Your Leader gains +1000 power during this turn. Then, you may K.O. any number of your
 * [Thriller Bark Pirates] type Characters with a cost of 2 or less. Your Leader gains an additional +1000 power
 * during this turn for every Character K.O.'d.
 * [Trigger] Draw 2 cards and trash 1 card from your hand."
 */
import { describe, expect, it } from 'vitest';
import { attack, endTurn } from '../helpers.ts';
import {
  C,
  mine,
  theirs,
  zone,
  n,
  mainEvent,
  counterEvent,
  offeredIds,
  kind,
  choose,
  hitAndTrigger,
  finishEmpty,
  act,
  decision,
} from './helpers-op06-ind-g4.ts';

const ASG = 'OP06-095';
// TBP cost<=2: Kumacy OP14-102 (cost 1), Victoria Cindry OP06-091 (cost 1). Lola OP06-094 is TBP cost 4. Gordon is FILM.
const own = [C.tbp1, C.cindry, C.lola, C.gordon];

function main() {
  return mine({ hand: [ASG], characters: own });
}

describe('OP06-095 Shadows Asgard: Leader +1000, then K.O. your cheap {Thriller Bark Pirates} Characters for more', () => {
  it("[Main] with no Character K.O.'d: the Leader gets +1000 only", () => {
    const g = main();
    mainEvent(g, g.find('p1', 'hand', ASG), { use: [false] });
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(zone(g, 'p1', 'characters')).toHaveLength(4);
    expect(zone(g, 'p1', 'trash')).toEqual([ASG]);
  });

  it('[Main] K.O. both eligible Characters: Leader +1000 +2000 = 8000; only TBP cost<=2 offered', () => {
    const g = main();
    act(g, { type: 'playCard', card: g.find('p1', 'hand', ASG) });
    expect(offeredIds(g)).toEqual([C.cindry, C.tbp1].sort());
    choose(g, [g.find('p1', 'characters', C.tbp1), g.find('p1', 'characters', C.cindry)]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(zone(g, 'p1', 'characters').sort()).toEqual([C.lola, C.gordon].sort());
    expect(n(g, 'p1', 'trash')).toBe(3);
  });

  it('"any number": K.O. just 1 of the 2: Leader 5000 +1000 +1000 = 7000', () => {
    const g = main();
    act(g, { type: 'playCard', card: g.find('p1', 'hand', ASG) });
    choose(g, [g.find('p1', 'characters', C.tbp1)]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(zone(g, 'p1', 'characters')).toContain(C.cindry);
  });

  it('"you may": the K.O. can be declined and then the Characters stay', () => {
    const g = main();
    act(g, { type: 'playCard', card: g.find('p1', 'hand', ASG) });
    expect(g.power(g.leader('p1'))).toBe(6000);
    // "you may ... any number": choosing none is the way to decline
    expect(decision(g)?.kind).toBe('choose');
    finishEmpty(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toHaveLength(4);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it("the opponent's Characters are never offered", () => {
    const g = mine({ hand: [ASG], characters: [C.tbp1] }, { characters: [C.cindry] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', ASG) });
    expect(offeredIds(g)).toEqual([C.tbp1]);
  });

  it('with no eligible Character the Leader still gets +1000', () => {
    const g = mine({ hand: [ASG], characters: [C.lola, C.gordon] });
    mainEvent(g, g.find('p1', 'hand', ASG));
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(kind(g)).toBe('main');
  });

  it('"during this turn": the bonus is gone on the next turn', () => {
    const g = main();
    act(g, { type: 'playCard', card: g.find('p1', 'hand', ASG) });
    choose(g, [g.find('p1', 'characters', C.tbp1), g.find('p1', 'characters', C.cindry)]);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Counter]: +1000 saves the Leader from a 5000 attack ... and each K.O. adds another +1000', () => {
    const g = theirs({ hand: [ASG], characters: [C.tbp1] }, {});
    attack(g, g.leader('p2'), g.leader('p1'));
    if (kind(g) === 'block') act(g, { type: 'block', blocker: null });
    expect(kind(g)).toBe('counter');
    counterEvent(g, g.find('p1', 'hand', ASG), {
      use: [true],
      picks: [[g.find('p1', 'characters', C.tbp1)]],
    });
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });

  it('[Counter] declining the K.O.: Leader 6000 beats the 5000 attacker, no Life is lost', () => {
    const g = theirs({ hand: [ASG], characters: [C.tbp1] }, {});
    attack(g, g.leader('p2'), g.leader('p1'));
    if (kind(g) === 'block') act(g, { type: 'block', blocker: null });
    counterEvent(g, g.find('p1', 'hand', ASG), { use: [false] });
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
    expect(zone(g, 'p1', 'characters')).toEqual([C.tbp1]);
  });

  it('[Trigger]: draw 2 cards, then trash 1 card from the hand', () => {
    const g = theirs(
      { life: [ASG, C.c1, C.c1, C.c1], hand: [C.c2], deck: [C.c3, C.c4, C.c5, C.c6] },
      {},
    );
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    // 1 hand card + 2 drawn, then 1 trashed (our choice)
    for (let i = 0; i < 6 && g.decider === 'p1' && kind(g) !== 'main'; i++) {
      if (kind(g) === 'choose') choose(g, [choicesFirst(g)]);
      else break;
    }
    expect(n(g, 'p1', 'hand')).toBe(2);
    expect(n(g, 'p1', 'deck')).toBe(2);
    expect(zone(g, 'p1', 'trash')).toContain(ASG);
    expect(n(g, 'p1', 'trash')).toBe(2);
  });
});

import { choices } from './helpers-op06-ind-g4.ts';
function choicesFirst(g: ReturnType<typeof main>) {
  return choices(g)[0]!;
}
void hitAndTrigger;
void attack;
