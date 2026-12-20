/** P-008 Yamato. */
import { describe, expect, it } from 'vitest';
import { activate, canPick, mk, offeredAb, pick, V } from './helpers-st0109g6.ts';
import { dec } from './helpers.ts';

const ID = 'P-008';
const AB = 'activate';
const start = (opp: (string | { card: string; rested?: boolean })[], rested = false) =>
  mk({ characters: [{ card: ID, rested }] }, { characters: opp });
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('P-008 Yamato', () => {
  it("[Activate: Main] rest this Character: rest 1 of the opponent's Characters with a cost of 2 or less", () => {
    const g = start([V.c1, V.c2, V.c3]);
    activate(g, me(g), AB);
    expect(g.card(me(g)).rested).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });

  it('QA-PROMO Q6: may be activated (and Yamato rested) when the opponent has no Character with a cost of 2 or less', () => {
    const g = start([V.c4]);
    expect(offeredAb(g, me(g), AB)).toBe(true);
    activate(g, me(g), AB);
    expect(g.card(me(g)).rested).toBe(true);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });

  it('"1", not "up to 1": with a single candidate it is rested at once, nothing is asked', () => {
    const g = start([V.c1]);
    activate(g, me(g), AB);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(true);
  });

  it('is not offered while Yamato is rested, and the Leader is never a target', () => {
    const g = start([V.c1], true);
    expect(offeredAb(g, me(g), AB)).toBe(false);
    const h = start([V.c1, V.c2]);
    activate(h, me(h), AB);
    expect(canPick(h, h.leader('p2'))).toBe(false);
  });
});
