/**
 * OP01-062 Crocodile (Leader, Blue/Purple, 5000, 4 Life, {Baroque Works}/{The Seven Warlords of the Sea}).
 * "[DON!! x1] When you activate an Event, you may draw 1 card if you have 4 or less cards in your
 * hand and haven't drawn a card using this Leader's effect during this turn."
 * Q&A (ledger Q44-Q47): the effect is checked after the Event has been activated and resolved
 * (hand counted then); activating an Event's [Trigger] is not activating an Event.
 * Scenery events: OP02-067 (Blue, cost 2, [Main] return up to 1 cost 4 or less Character; hand
 * unchanged) and OP03-056 (Blue, cost 3, [Main] Draw 2 cards, [Trigger] Activate this card's [Main]).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  canFinish,
  chooseNone,
  count,
  decision,
  kind,
  myTurn,
  play,
  SG,
  side,
  theirTurn,
  settleNo,
  useCounter,
  payDon,
} from './helpers-op01-ind-g1.ts';

const E2 = 'OP02-067';
const D2 = 'OP03-056';

function game(hand: string[], leaderDon = 1, active = 8, life: string[] = [SG.blue1, SG.blue1]) {
  return myTurn(
    side({ card: 'OP01-062', don: leaderDon } as never, SG.blue1, {
      hand,
      life,
      costArea: { active, rested: 0 },
    }),
    side(SG.redLeader, SG.red1, { characters: [SG.red1] }),
  );
}

/** Activate an Event, skip its target pick, then answer the Leader's "may draw" (yes/no/not asked). */
function cast(g: ReturnType<typeof game>, ev: string, draw: boolean | null = true): boolean {
  play(g, g.find('p1', 'hand', ev));
  if (kind(g) === 'choose' && canFinish(g)) chooseNone(g);
  if (kind(g) === 'optional' && decision(g)!.player === 'p1') {
    if (draw !== null) act(g, { type: 'optional', accept: draw });
    return true;
  }
  return false;
}

const filler = (n: number) => Array.from({ length: n }, () => SG.red1);

describe('OP01-062 Crocodile (Leader): [DON!! x1] when I activate an Event, may draw 1 if hand is 4 or less', () => {
  it('Event + 3 others: after it resolves I hold 3 cards, so I may draw: hand 4', () => {
    const g = game([E2, ...filler(3)]);
    expect(cast(g, E2)).toBe(true);
    expect(count(g, 'p1', 'hand')).toBe(4);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('boundary: hand of 4 after the Event is paid and resolved still draws (5 cards before)', () => {
    const g = game([E2, ...filler(4)]);
    cast(g, E2);
    expect(count(g, 'p1', 'hand')).toBe(5);
  });

  it('hand of 5 after the Event resolved: no draw', () => {
    const g = game([E2, ...filler(5)]);
    cast(g, E2);
    expect(count(g, 'p1', 'hand')).toBe(5);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });

  it('"you may": declining draws nothing', () => {
    const g = game([E2, ...filler(2)]);
    cast(g, E2, false);
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });

  it('without DON!! on the Leader there is no draw', () => {
    const g = game([E2, ...filler(2)], 0);
    expect(cast(g, E2, null)).toBe(false);
    expect(count(g, 'p1', 'hand')).toBe(2);
  });

  it('Q44: first Event leaves 5 cards (no draw), the second leaves 4 (draw), once not yet drawn', () => {
    const g = game([E2, E2, ...filler(4)]);
    cast(g, E2); // 6 -> 5: not 4 or less
    expect(count(g, 'p1', 'hand')).toBe(5);
    cast(g, E2); // 5 -> 4: draw
    expect(count(g, 'p1', 'hand')).toBe(5);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('once per turn: a second Event that also qualifies draws nothing more', () => {
    const g = game([E2, E2, ...filler(2)]);
    cast(g, E2); // 4 -> 3, draw -> 4
    expect(count(g, 'p1', 'hand')).toBe(4);
    expect(cast(g, E2, null)).toBe(false); // 4 -> 3, no draw
    expect(count(g, 'p1', 'hand')).toBe(3);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('declining the first chance does not use it up: a later Event may draw', () => {
    const g = game([E2, E2, ...filler(1)]);
    cast(g, E2, false);
    cast(g, E2, true);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('Q45: the hand is counted after the Event resolved: Event that draws 2 pushes me to 5, no draw', () => {
    const g = game([D2, ...filler(3)]);
    expect(cast(g, D2, null)).toBe(false);
    expect(count(g, 'p1', 'hand')).toBe(5); // 3 after paying, +2 from the Event
    expect(count(g, 'p1', 'deck')).toBe(13);
  });

  it('Q45: an Event that draws 2 and leaves me at 4: draw', () => {
    const g = game([D2, ...filler(2)]);
    expect(cast(g, D2)).toBe(true);
    expect(count(g, 'p1', 'hand')).toBe(5); // 2 + 2 + 1
    expect(count(g, 'p1', 'deck')).toBe(12);
  });

  it('Q46: activating an Event’s [Trigger] from Life is not activating an Event: no draw', () => {
    const g = theirTurn(
      side({ card: 'OP01-062', don: 1 } as never, SG.blue1, { life: [D2, SG.blue1] }),
      side(SG.redLeader, SG.red1, { characters: [SG.red5], costArea: { active: 0, rested: 0 } }),
    );
    attack(g, g.find('p2', 'characters', SG.red5), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    settleNo(g, 'p1');
    expect(count(g, 'p1', 'hand')).toBe(2); // the Event drew 2, nothing from the Leader
  });

  it('it also works on the opponent’s turn: an Event [Counter] I activate draws', () => {
    // EB04-040 Purple Event, cost 1: [Counter] DON!! -1: your Leader gains +4000 power during this battle.
    const g = theirTurn(
      side({ card: 'OP01-062', don: 1 } as never, SG.blue1, {
        hand: ['EB04-040', SG.red1],
        costArea: { active: 3, rested: 0 },
      }),
      side(SG.redLeader, SG.red1, { characters: [SG.red3] }),
    );
    attack(g, g.find('p2', 'characters', SG.red3), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    useCounter(g, g.find('p1', 'hand', 'EB04-040'), g.leader('p1'));
    if (kind(g) === 'optional' && count(g, 'p1', 'hand') === 1)
      act(g, { type: 'optional', accept: true });
    payDon(g, 1, 'costRested');
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    expect(kind(g)).toBe('counter');
    expect(count(g, 'p1', 'hand')).toBe(2);
  });
});
