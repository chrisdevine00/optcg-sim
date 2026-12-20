/** ST05-004 Uta. */
import { describe, expect, it } from 'vitest';
import {
  canPick,
  decline,
  don,
  mk,
  p2Attacks,
  payDon,
  pick,
  accept,
  V,
} from './helpers-st0109g3.ts';
import { endCounter, passBlock } from './helpers.ts';

const ID = 'ST05-004';
const blocked = () => {
  const g = p2Attacks({ characters: [ID] }, { characters: ['OP01-103', V.c5, V.c6] });
  g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
  return g;
};

describe('ST05-004 Uta', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Block] DON!! -1: rests up to 1 opposing Character with a cost of 5 or less', () => {
    const g = blocked();
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(false);
    expect(don(g, 'p1').deck).toBe(1);
    endCounter(g);
  });

  it('declining the DON!! -1 rests nothing', () => {
    const g = blocked();
    decline(g);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(false);
    expect(don(g, 'p1').deck).toBe(0);
  });

  it('does not fire when it does not block', () => {
    const g = p2Attacks({ characters: [ID] }, { characters: ['OP01-103', V.c5] });
    passBlock(g);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(false);
  });
});
