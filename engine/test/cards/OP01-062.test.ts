/** OP01-062 Crocodile (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, game, hand, passBlock, V } from './helpers.ts';
import { p2Attacks } from './helpers-a09g1.ts';

const ID = 'OP01-062';
const EVENT = 'OP12-038'; // [Counter] Your Leader gains +3000 power during this battle (cost 1)
const start = (nHand: number, leaderDon = 1) => {
  const g = p2Attacks(
    {
      leader: { card: ID, don: leaderDon },
      hand: Array.from({ length: nHand }, () => EVENT),
      costArea: { active: 5, rested: 0 },
    },
    V.c4,
  );
  passBlock(g);
  expectDecision(g, 'counter', 'p1');
  return g;
};
const counter = (g: ReturnType<typeof start>) =>
  g.act({ type: 'activate', card: g.find('p1', 'hand', EVENT), ability: 'counter' });

describe('OP01-062 Crocodile', () => {
  it('[DON!! x1] When you activate an Event, you may draw 1 card if you have 4 or less cards in hand', () => {
    const g = start(4); // 3 left after the Event resolves
    counter(g);
    accept(g);
    expect(hand(g, 'p1')).toHaveLength(4);
  });

  it('QA-OP01 Q45: read after the Event resolved: with 6 cards, the Event leaves 5 and nothing is offered', () => {
    const g = start(6);
    counter(g);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(hand(g, 'p1')).toHaveLength(5);
  });

  it('QA-OP01 Q45: with 5 cards, the Event leaves 4 and the draw is offered', () => {
    const g = start(5);
    counter(g);
    accept(g);
    expect(hand(g, 'p1')).toHaveLength(5);
  });

  it('once a card was drawn this way, a second Event the same turn draws nothing', () => {
    const g = start(3);
    counter(g);
    accept(g);
    expect(hand(g, 'p1')).toHaveLength(3);
    counter(g);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('a declined draw does not spend it (DECISIONS R5): the next Event may still draw', () => {
    const g = start(3);
    counter(g);
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    counter(g);
    accept(g);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('without a DON!! given to the Leader it does not fire', () => {
    const g = start(3, 0);
    counter(g);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('QA-OP01 Q46: the hand is read after the Event resolved: an Event that draws back to 5 allows no draw', () => {
    const DRAW2 = 'OP03-056'; // [Main] draw 2 (cost 3)
    const g = game(
      {
        leader: { card: ID, don: 1 },
        hand: [DRAW2, V.c1, V.c1, V.c1],
        costArea: { active: 5, rested: 0 },
      },
      { leader: 'ST03-001' },
    );
    g.act({ type: 'playCard', card: g.find('p1', 'hand', DRAW2) });
    expect(dec(g)?.kind).not.toBe('optional');
    expect(hand(g, 'p1')).toHaveLength(5);
  });

  it("QA-OP01 Q47: activating an Event's [Trigger] is not activating an Event: no draw offered", () => {
    const TRIG = 'OP09-020'; // Event with [Trigger] Draw 1 card
    const g = p2Attacks(
      {
        leader: { card: ID, don: 1 },
        life: [TRIG, V.c1],
        hand: [V.c1],
        costArea: { active: 5, rested: 0 },
      },
      V.c4,
    );
    passBlock(g);
    if (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expect(dec(g)?.kind).not.toBe('optional');
    expect(hand(g, 'p1')).toHaveLength(2); // V.c1 plus the [Trigger]'s own draw
  });
});
