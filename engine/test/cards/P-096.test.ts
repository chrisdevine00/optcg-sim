/** P-096 Girl. */
import { describe, expect, it } from 'vitest';
import {
  don,
  expectDecision,
  game,
  hand,
  none,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  trash,
  V,
} from './helpers.ts';
import { activate, canPick, offeredAb } from './helpers-w3s.ts';

const ID = 'P-096';
const AB = 'give-don';
const NAMI = 'OP10-013'; // vanilla Nami, cost 5
const NAMI_LEADER = 'OP03-040';
const mk = (p1: Parameters<typeof game>[0] extends infer T ? Partial<T> : never = {}) =>
  game({ leader: PLAIN_PURPLE, costArea: { active: 3, rested: 4 }, ...p1 }, { leader: PLAIN_BLUE });

describe('P-096 Girl', () => {
  it('[On Play] draws 1 card and trashes 1 card from your hand', () => {
    const g = mk({ hand: [ID, V.c1], deck: [V.c2, V.c3] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expectDecision(g, 'main', 'p1');
  });

  it('[Activate: Main] [Once Per Turn] gives 1 rested DON!! to your [Nami] Character', () => {
    const g = mk({ characters: [ID, NAMI, V.c1] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p1', 'characters', NAMI))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'characters', NAMI)]);
    expect(g.card(g.find('p1', 'characters', NAMI)).don).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3, given: 1 });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('a [Nami] Leader is a legal target too', () => {
    const g = mk({ leader: NAMI_LEADER, characters: [ID, NAMI] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('with no [Nami] on the field nothing is given (the use is still spent)', () => {
    const g = mk({ characters: [ID, V.c1] });
    activate(g, g.find('p1', 'characters', ID), AB);
    if (g.legal().some((a) => a.type === 'done')) none(g);
    expect(don(g, 'p1')).toMatchObject({ rested: 4, given: 0 });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('only a rested DON!! card is given: with none rested nothing happens', () => {
    const g = mk({ characters: [ID, NAMI], costArea: { active: 5, rested: 0 } });
    activate(g, g.find('p1', 'characters', ID), AB);
    if (g.legal().some((a) => a.type === 'done')) none(g);
    expect(don(g, 'p1')).toMatchObject({ active: 5, given: 0 });
    expect(g.card(g.find('p1', 'characters', NAMI)).don).toBe(0);
  });
});
