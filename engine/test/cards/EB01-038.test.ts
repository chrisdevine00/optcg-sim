/** EB01-038 Oh Come My Way. */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../fixtures/index.ts';
import { withKeywords } from '../../src/testing.ts';
import {
  accept,
  dec,
  decline,
  don,
  endCounter,
  expectDecision,
  game,
  hand,
  payDon,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  V,
} from './helpers.ts';
import { counterStep, useCounter } from './helpers-luffyace.ts';
import { BW_LEADER } from './helpers-eb01g2.ts';
import { damageWith } from './triggers.ts';

const ID = 'EB01-038';
const chars = (g: TestGame) => g.zone('p1', 'characters').map((c) => c.card);
/** p2's 9000 V.c7 attacks p1's Leader; p1 has the active V.c3 (5000) and V.c2 (4000). */
const start = (leader = BW_LEADER) =>
  counterStep({
    leader,
    hand: [ID],
    characters: [V.c3, V.c2],
    costArea: { active: 3, rested: 0 },
    life: [PURPLE, PURPLE, PURPLE],
  });

describe('EB01-038 Oh Come My Way', () => {
  it('[Counter] DON!! -1: the attack moves to the selected active Character (QA-EB01 Q13)', () => {
    const g = start();
    const deckBefore = don(g, 'p1').deck;
    useCounter(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(deckBefore + 1);
    expectDecision(g, 'choose', 'p1');
    // Only your Characters, not your Leader.
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(2);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(1);
    endCounter(g);
    expect(chars(g)).toEqual([V.c2]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('QA-EB01 EB01-038 Q14: a [Blocker] made the new target cannot block', () => {
    const g = start();
    g.state = withKeywords(g.state, V.c2, ['Blocker']);
    useCounter(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(dec(g)?.kind).toBe('counter');
    expect(g.legal().some((a) => a.type === 'block')).toBe(false);
    endCounter(g);
    expect(chars(g)).toEqual([V.c3]);
  });

  it('with a Leader whose type does not include Baroque Works the DON!! is returned and the target stays', () => {
    const g = start(PLAIN_PURPLE);
    const deckBefore = don(g, 'p1').deck;
    useCounter(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(deckBefore + 1);
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(0);
    endCounter(g);
    expect(chars(g)).toEqual([V.c3, V.c2]);
  });

  it('the DON!! -1 is optional: declining it changes nothing', () => {
    const g = start();
    useCounter(g, ID);
    decline(g);
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(0);
    expect(dec(g)?.kind).toBe('counter');
  });

  const blocked = () => {
    const g = game(
      {
        leader: BW_LEADER,
        hand: [ID],
        characters: [V.c3, V.c2, { card: V.c1, rested: true }],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withKeywords(g.state, V.c2, ['Blocker']);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    g.act({ type: 'block', blocker: g.find('p1', 'characters', V.c2) });
    return g;
  };

  it('owner (EB-01.12, 2026-12-21): played after a block, the target still changes; the blocker stays rested', () => {
    const g = blocked();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(1);
    expect(g.card(g.find('p1', 'characters', V.c2)).rested).toBe(true);
    // The Block Step has passed: no block is offered again.
    expect(g.legal().some((a) => a.type === 'block')).toBe(false);
    endCounter(g);
    // The 9000 attacker K.O.s the new target (5000); the blocker (4000) survives.
    expect(chars(g)).toEqual([V.c2, V.c1]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('owner (EB-01.12): after a block a rested Character may be chosen, even the blocker itself', () => {
    const g = blocked();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    // Every Character of yours is offered, active or rested (the blocker included).
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(3);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(1);
    endCounter(g);
    expect(chars(g)).toEqual([V.c3, V.c2]);
  });

  it('[Trigger] DON!! -1: draw 2 cards', () => {
    const g = damageWith(ID, { costArea: { active: 2, rested: 0 } });
    const before = hand(g, 'p1').length;
    g.act({ type: 'trigger', activate: true });
    payDon(g);
    expect(hand(g, 'p1')).toHaveLength(before + 2);
    expect(don(g, 'p1').active).toBe(1);
  });
});
