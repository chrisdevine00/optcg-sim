/** OP07-058 Island of Women. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, pick, trash } from './helpers.ts';
import {
  activate,
  AMAZON,
  canPick,
  ids,
  KUJA,
  KUJA_L,
  mk,
  offeredAb,
  V,
} from './helpers-op07g3.ts';

const ID = 'OP07-058';
const start = (p1: Parameters<typeof mk>[0] = {}) =>
  mk({ leader: KUJA_L, stage: ID, hand: [V.c1], characters: [AMAZON, KUJA, V.c3], ...p1 });
const use = (g: ReturnType<typeof start>) => activate(g, g.find('p1', 'stage', ID), 'activate');

describe('OP07-058 Island of Women', () => {
  it('trash 1 card from hand and rest this Stage: with a {Kuja Pirates} Leader returns up to 1 {Amazon Lily}/{Kuja Pirates} Character to the hand', () => {
    const g = start();
    use(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'characters', AMAZON)]);
    expect(hand(g, 'p1')).toEqual([AMAZON]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
  });

  it('a {Kuja Pirates} Character may be returned too, and "up to 1" may be declined', () => {
    const g = start();
    use(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(canPick(g, g.find('p1', 'characters', KUJA))).toBe(true);
    g.act({ type: 'done' });
    expect(ids(g, 'p1', 'characters')).toEqual([AMAZON, KUJA, V.c3]);
  });

  it('with another Leader the costs are paid (the Leader check is part of the effect) and nothing returns', () => {
    const g = start({ leader: 'ST03-001' });
    use(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p1', 'characters')).toEqual([AMAZON, KUJA, V.c3]);
  });

  it('needs a card in hand to trash', () => {
    const g = start({ hand: [] });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });

  it('not offered while the Stage is rested', () => {
    const g = start({ stage: { card: ID, rested: true } });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });
});
