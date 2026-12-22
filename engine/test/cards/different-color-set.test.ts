/**
 * "A different color than the returned Character" (owner, 2026-12-21: OP-01.3 OP01-002 Trafalgar
 * Law and EB-01.11 EB01-020 Chambres) compares the color set as a whole. Return a red/green
 * Character: red/blue, mono-red, mono-green and any other set are legal; only exactly red/green is
 * not. No printed Character is multicolored, so the cards here are copies of a vanilla with their
 * colors changed.
 */
import { describe, expect, it } from 'vitest';
import type { Card } from '@optcg/cards';
import { createFromScenario, type CardId, type InstanceId } from '@optcg/engine';
import { cards, TestGame, type ScenarioInput } from '../fixtures/index.ts';
import { pick, PLAIN_BLUE, V } from './helpers.ts';
import { SUPERNOVAS } from './helpers-eb01g1.ts';

const VANILLA = 'OP04-007'; // Sanji, Red, cost 1, 2000, no text
const COLORS = {
  'X-RG': ['Red', 'Green'],
  'X-RG2': ['Green', 'Red'], // the same set, written in the other order
  'X-RB': ['Red', 'Blue'],
  'X-R': ['Red'],
  'X-G': ['Green'],
  'X-P': ['Purple'],
} as const;
type X = keyof typeof COLORS;

const base = cards();
const lookup = (id: CardId): Card | undefined => {
  const colors = (COLORS as Record<string, readonly string[]>)[id];
  if (!colors) return base(id);
  return { ...base(VANILLA)!, id, name: `Test ${id}`, colors: [...colors] } as Card;
};
const mk = (input: ScenarioInput) => {
  const step = createFromScenario({
    seed: 1,
    turn: 3,
    activePlayer: 'p1',
    firstPlayer: 'p1',
    ...input,
    cards: lookup,
  });
  return new TestGame(step.state, step.events);
};
const deck = { deck: Array(10).fill(V.c1), life: Array(3).fill(V.c1) };
const HAND: X[] = ['X-RG2', 'X-RB', 'X-R', 'X-G', 'X-P'];

/** The hand cards offered for the play, after the red/green Character returned. */
const offered = (g: TestGame): string[] =>
  g
    .legal()
    .flatMap((a) =>
      a.type === 'pick' && typeof a.choice === 'string'
        ? [g.card(a.choice as InstanceId).card]
        : [],
    )
    .sort();

describe('"a different color" compares the color set as a whole', () => {
  it('OP01-002 Law: returning red/green allows red/blue, mono-red, mono-green and purple, not red/green', () => {
    const g = mk({
      p1: {
        ...deck,
        leader: 'OP01-002',
        characters: ['X-RG', V.c1, V.c1, V.c1, V.c1],
        hand: HAND,
        costArea: { active: 10, rested: 0 },
      },
      p2: { ...deck, leader: PLAIN_BLUE },
    });
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'activate' });
    pick(g, [g.find('p1', 'characters', 'X-RG')]);
    expect(offered(g)).toEqual(['X-G', 'X-P', 'X-R', 'X-RB'].sort());
  });

  it('EB01-020 Chambres: the same comparison', () => {
    const g = mk({
      p1: {
        ...deck,
        leader: SUPERNOVAS,
        characters: ['X-RG'],
        hand: ['EB01-020', ...HAND],
        costArea: { active: 10, rested: 0 },
      },
      p2: { ...deck, leader: PLAIN_BLUE },
    });
    g.act({ type: 'playCard', card: g.find('p1', 'hand', 'EB01-020') });
    // One Character: it returns without a question; then the play is asked.
    expect(offered(g)).toEqual(['X-G', 'X-P', 'X-R', 'X-RB'].sort());
  });

  it('EB01-020 Chambres: returning a mono-red Character bars only mono-red', () => {
    const g = mk({
      p1: {
        ...deck,
        leader: SUPERNOVAS,
        characters: ['X-R'],
        hand: ['EB01-020', 'X-RG', 'X-R', 'X-G'],
        costArea: { active: 10, rested: 0 },
      },
      p2: { ...deck, leader: PLAIN_BLUE },
    });
    g.act({ type: 'playCard', card: g.find('p1', 'hand', 'EB01-020') });
    expect(offered(g)).toEqual(['X-G', 'X-RG'].sort());
  });
});
