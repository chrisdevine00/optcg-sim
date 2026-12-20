/** ST06-017 Navy HQ (Stage). QA-ST06 Q8. */
import { describe, expect, it } from 'vitest';
import { activate, mk, mkLeader, offeredAb, SAKAZUKI, V } from './helpers-st0109g4.ts';
import { none, pick, play } from './helpers.ts';

const ID = 'ST06-017';
const cost = (g: ReturnType<typeof mk>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;
const opp = { characters: [V.c6, V.c4] };

describe('ST06-017 Navy HQ', () => {
  it('[On Play] gives up to 1 opposing Character -1 cost this turn', () => {
    const g = mk({ hand: [ID] }, opp);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c6)).toBe(5);
    expect(cost(g, V.c4)).toBe(4);
  });

  it('[On Play] "up to 1": may choose nobody', () => {
    const g = mk({ hand: [ID] }, opp);
    play(g, ID);
    none(g);
    expect(cost(g, V.c6)).toBe(6);
  });

  it('[Activate: Main] rest this Stage: with a {Navy} Leader, -1 cost on an opposing Character', () => {
    const g = mkLeader(SAKAZUKI, { stage: ID }, opp);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, V.c4)).toBe(3);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });

  it('Q8: the [On Play] and the [Activate: Main] may lower different Characters', () => {
    const g = mkLeader(SAKAZUKI, { hand: [ID] }, opp);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, V.c6)).toBe(5);
    expect(cost(g, V.c4)).toBe(3);
  });

  it('without a {Navy} Leader the [Activate: Main] is still offered and rests the Stage, but does nothing', () => {
    const g = mk({ stage: ID }, opp);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    expect(cost(g, V.c6)).toBe(6);
    expect(cost(g, V.c4)).toBe(4);
  });
});
