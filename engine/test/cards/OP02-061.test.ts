/** OP02-061 Morley. */
import { describe, expect, it } from 'vitest';
import { expectDecision, passBlock, V } from './helpers.ts';
import { attackLeader, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-061';
const BLOCKER5 = 'OP05-066'; // {Blocker}, cost 5
const BLOCKER6 = 'OP12-106'; // {Blocker}, cost 6
const canBlock = (g: ReturnType<typeof mk>, blocker: string) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === blocker);

const start = (handSize: number, opp: string[]) => {
  const g = mk(
    RED,
    { characters: [ID], hand: Array.from({ length: handSize }, () => V.c1) },
    { characters: opp },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP02-061 Morley', () => {
  it('[When Attacking]: with 1 or less cards in hand a [Blocker] with a cost of 5 or less cannot be activated', () => {
    const g = start(1, [BLOCKER5]);
    expectDecision(g, 'block', 'p2');
    expect(canBlock(g, g.find('p2', 'characters', BLOCKER5))).toBe(false); // cost 5 is barred
    passBlock(g);
  });

  it('a [Blocker] with a cost of 6 can still block', () => {
    const g = start(0, [BLOCKER5, BLOCKER6]);
    expect(canBlock(g, g.find('p2', 'characters', BLOCKER6))).toBe(true);
    expect(canBlock(g, g.find('p2', 'characters', BLOCKER5))).toBe(false);
  });

  it('with 2 cards in hand the Blockers are not barred', () => {
    const g = start(2, [BLOCKER5]);
    expect(canBlock(g, g.find('p2', 'characters', BLOCKER5))).toBe(true);
  });

  it('the bar lasts only this battle', () => {
    const g = start(1, [BLOCKER5]);
    passBlock(g);
    while (g.legal().some((a) => a.type === 'endCounter')) g.act({ type: 'endCounter' });
    while (g.legal().some((a) => a.type === 'trigger')) g.act({ type: 'trigger', activate: false });
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', BLOCKER5)).keywords).toContain('Blocker');
  });
});
