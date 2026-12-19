/**
 * OP01-004 Usopp (Character, Red, cost 2, 3000, Counter +2000, {Straw Hat Crew}).
 * "[DON!! x1] [Your Turn] [Once Per Turn] Draw 1 card when your opponent activates an Event."
 * Q&A (ledger Q4-Q6): an Event's [Trigger] is not activating an Event; the draw is not optional;
 * it happens after the Event has been activated and has resolved.
 * Scenery event: OP17-076 (Purple, cost 0): [Counter] You may trash 1 card from your hand: +3000 power
 * during this battle. [Trigger] DON!! -1: Draw 2 cards.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  chooseIfAsked,
  count,
  kind,
  myTurn,
  noDefence,
  passBlock,
  payWith,
  play,
  SG,
  settleYes,
  side,
  theirTurn,
  useCounter,
} from './helpers-op01-ind-g1.ts';

const U = 'OP01-004';
const EV = 'OP17-076';

function game(
  usoppDon: number,
  oppHand: string[] = [EV, EV, SG.purple1, SG.purple1],
  oppLife: string[] = [SG.purple1, SG.purple1],
) {
  return myTurn(
    side(SG.blueLeader, SG.blue1, {
      characters: [{ card: U, don: usoppDon }, SG.blue3] as never,
      costArea: { active: 3, rested: 0 },
    }),
    side(SG.purpleLeader, SG.purple1, {
      hand: oppHand,
      life: oppLife,
      costArea: { active: 3, rested: 0 },
    }),
  );
}

/** p2 uses one Counter Event from hand on their Leader, trashing a filler card as its cost. */
function counterEvent(g: ReturnType<typeof game>) {
  useCounter(g, g.find('p2', 'hand', EV), g.leader('p2'));
  if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
  if (kind(g) === 'choose') payWith(g, [g.find('p2', 'hand', SG.purple1)]);
  chooseIfAsked(g, [g.leader('p2')]);
}

/** Usopp attacks the opposing Leader and p2 uses `n` Counter Events from hand on their Leader. */
function swingWithCounters(g: ReturnType<typeof game>, n: number) {
  attack(g, g.find('p1', 'characters', U), g.leader('p2'));
  passBlock(g);
  for (let i = 0; i < n; i++) counterEvent(g);
  act(g, { type: 'endCounter' });
}

describe('OP01-004 Usopp: [DON!! x1] [Your Turn] [Once Per Turn] draw 1 when the opponent activates an Event', () => {
  it('the opponent activates a Counter Event on my turn: I draw 1', () => {
    const g = game(1);
    swingWithCounters(g, 1);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('Q5: the draw is not optional (no question is asked)', () => {
    const g = game(1);
    attack(g, g.find('p1', 'characters', U), g.leader('p2'));
    passBlock(g);
    counterEvent(g);
    expect(kind(g)).toBe('counter');
    act(g, { type: 'endCounter' });
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('without a DON!! card on Usopp nothing is drawn', () => {
    const g = game(0);
    swingWithCounters(g, 1);
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('[Once Per Turn]: two Events in the same turn draw only 1 card', () => {
    const g = game(1);
    swingWithCounters(g, 2);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('Q4: activating an Event’s [Trigger] from Life is not activating an Event: no draw', () => {
    const g = game(1, [], [EV, SG.purple1]);
    attack(g, g.find('p1', 'characters', SG.blue3), g.leader('p2'));
    noDefence(g);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p2');
    expect(count(g, 'p2', 'hand')).toBe(2); // the Trigger resolved: Draw 2
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('it is [Your Turn] only: an Event the opponent plays in their own turn draws nothing', () => {
    // OP03-056 Blue, cost 3, [Main] Draw 2 cards.
    const g = theirTurn(
      side(SG.blueLeader, SG.blue1, { characters: [{ card: U, don: 1 }] as never }),
      side(SG.blueLeader, SG.blue1, { hand: ['OP03-056'], costArea: { active: 3, rested: 0 } }),
    );
    play(g, g.find('p2', 'hand', 'OP03-056'));
    settleYes(g, 'p2');
    expect(count(g, 'p2', 'hand')).toBe(2);
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('an Event I activate myself does not draw', () => {
    // OP03-056 Blue, cost 3, [Main] Draw 2 cards.
    const g = myTurn(
      side(SG.blueLeader, SG.blue1, {
        hand: ['OP03-056'],
        characters: [{ card: U, don: 1 }] as never,
        costArea: { active: 3, rested: 0 },
      }),
      side(SG.blueLeader, SG.blue1),
    );
    play(g, g.find('p1', 'hand', 'OP03-056'));
    settleYes(g, 'p1');
    expect(count(g, 'p1', 'hand')).toBe(2);
  });

  it('Usopp does not draw for a Character the opponent plays (only Events count)', () => {
    const g = game(1, [SG.purple1]);
    attack(g, g.find('p1', 'characters', U), g.leader('p2'));
    passBlock(g);
    expect(count(g, 'p1', 'hand')).toBe(0);
  });
});
