/** OP07-024 Koala. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  canPick,
  decline,
  dec,
  expectDecision,
  FISH3,
  isRested,
  p2Attacks,
  pick,
  rested,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-024';
const FISH6 = 'OP06-037'; // {Fish-Man}, cost 6
const oppAttack = (
  p1chars: (string | { card: string; rested: boolean })[] = [ID, FISH3, FISH6, V.c3],
) => p2Attacks({ leader: 'ST01-001', characters: p1chars }, V.c4, [V.c4]);

describe('OP07-024 Koala', () => {
  it("[On Your Opponent's Attack]: rest this Character: a {Fish-Man} Character with a cost of 5 or less gains [Blocker] during this turn", () => {
    const g = oppAttack();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(true);
    // {Fish-Man} cost 3 only: not the cost-6 {Fish-Man}, not a vanilla of another type.
    expect(canPick(g, at(g, 'p1', 'characters', FISH3))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'characters', FISH6))).toBe(false);
    expect(canPick(g, at(g, 'p1', 'characters', V.c3))).toBe(false);
    pick(g, [at(g, 'p1', 'characters', FISH3)]);
    expect(g.card(at(g, 'p1', 'characters', FISH3)).keywords).toContain('Blocker');
    // QA-OP07 Q9: it may block this very attack.
    expectDecision(g, 'block', 'p1');
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', FISH3)),
    ).toBe(true);
  });

  it('"you may": declining rests nothing and grants nothing', () => {
    const g = oppAttack();
    decline(g);
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(false);
    expect(g.card(at(g, 'p1', 'characters', FISH3)).keywords).not.toContain('Blocker');
    expectDecision(g, 'block', 'p1');
  });

  it('a rested Koala cannot pay the cost', () => {
    const g = oppAttack([rested(ID), FISH3]);
    if (dec(g)?.kind === 'optional')
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    expect(g.card(at(g, 'p1', 'characters', FISH3)).keywords).not.toContain('Blocker');
  });

  it('the [Blocker] lasts the turn, not only the battle', () => {
    const g = oppAttack();
    accept(g);
    pick(g, [at(g, 'p1', 'characters', FISH3)]);
    g.act({ type: 'block', blocker: null });
    expect(g.card(at(g, 'p1', 'characters', FISH3)).keywords).toContain('Blocker');
  });
});
