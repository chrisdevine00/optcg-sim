/** OP01-004 Usopp. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, game, hand, passBlock, PLAIN_BLUE } from './helpers.ts';
import { donArea, SHC, SHC_LEADER } from './helpers-luffyace.ts';

const ID = 'OP01-004';
const EVENT = 'OP12-038'; // [Counter] (cost 1)
const MAIN_EVENT = 'OP03-056'; // [Main] Draw 2 (cost 3), no [Trigger] of note

const start = (usoppDon = 1) => {
  const g = game(
    { leader: SHC_LEADER, characters: [{ card: ID, don: usoppDon }, SHC.franky4], ...donArea(2) },
    { leader: PLAIN_BLUE, hand: [EVENT, EVENT], ...donArea(2) },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', SHC.franky4),
    target: g.leader('p2'),
  });
  passBlock(g);
  expectDecision(g, 'counter', 'p2');
  return g;
};
const counter = (g: ReturnType<typeof start>) =>
  g.act({ type: 'activate', card: g.find('p2', 'hand', EVENT), ability: 'counter' });

describe('OP01-004 Usopp', () => {
  it('[DON!! x1] [Your Turn]: draws 1 card when your opponent activates an Event', () => {
    const g = start();
    const h = hand(g, 'p1').length;
    counter(g);
    expect(hand(g, 'p1')).toHaveLength(h + 1);
  });

  it('[Once Per Turn]: a second Event the same turn draws nothing more', () => {
    const g = start();
    const h = hand(g, 'p1').length;
    counter(g);
    counter(g);
    expect(hand(g, 'p1')).toHaveLength(h + 1);
  });

  it('without a DON!! given Usopp draws nothing', () => {
    const g = start(0);
    const h = hand(g, 'p1').length;
    counter(g);
    expect(hand(g, 'p1')).toHaveLength(h);
  });

  it('does not fire on your own Event', () => {
    const g = game(
      { leader: SHC_LEADER, characters: [{ card: ID, don: 1 }], hand: [MAIN_EVENT], ...donArea(5) },
      { leader: PLAIN_BLUE },
    );
    const h = hand(g, 'p1').length;
    g.act({ type: 'playCard', card: g.find('p1', 'hand', MAIN_EVENT) });
    // The Event itself draws 2 and leaves the hand: net +1; Usopp adds nothing.
    expect(hand(g, 'p1')).toHaveLength(h + 1);
  });

  it("does not fire on the opponent's own turn", () => {
    const g = game(
      { leader: SHC_LEADER, characters: [{ card: ID, don: 1 }], ...donArea(2) },
      { leader: PLAIN_BLUE, hand: [MAIN_EVENT], ...donArea(5) },
      { turn: 4, activePlayer: 'p2' },
    );
    const h = hand(g, 'p1').length;
    g.act({ type: 'playCard', card: g.find('p2', 'hand', MAIN_EVENT) });
    expect(dec(g)).toBeTruthy();
    expect(hand(g, 'p1')).toHaveLength(h);
  });
});
