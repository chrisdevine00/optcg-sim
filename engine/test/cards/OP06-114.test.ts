/** OP06-114 Wyper. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  dec,
  decline,
  game,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  payDon,
  pick,
  play,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w4sb.ts';
import { orderAll } from './helpers-op15g2.ts';

const ID = 'OP06-114';
/** Cost-1 Stage (inert without a {Dressrosa} Leader). */
const STAGE1 = 'OP04-096';
/** [Upper Yard] (a cost-1 Stage) and a {Shandian Warrior} vanilla. */
const UPPER_YARD = 'OP05-117';
const SHANDIAN = 'OP06-105';

const mk = (myStage?: string, theirStage?: string) =>
  game(
    {
      leader: PLAIN_BLUE,
      hand: [ID],
      costArea: { active: 5, rested: 0 },
      deck: [V.c1, SHANDIAN, UPPER_YARD, V.c2, V.c3, V.c4, V.c5],
      ...(myStage ? { stage: myStage } : {}),
    },
    { leader: PLAIN_PURPLE, ...(theirStage ? { stage: theirStage } : {}) },
  );
type G = ReturnType<typeof mk>;
const deck = (g: G, p: 'p1' | 'p2') => g.zone(p, 'deck').map((c) => c.card);
const playIt = (g: G) => {
  play(g, ID);
  payDon(g);
};

describe('OP06-114 Wyper', () => {
  it("Q53: the opponent's cost-1 Stage may pay; look at 5, add an [Upper Yard] or {Shandian Warrior} card, the rest to the bottom", () => {
    const g = mk(undefined, STAGE1);
    playIt(g);
    accept(g);
    expect(g.zone('p2', 'stage')).toEqual([]);
    expect(deck(g, 'p2').at(-1)).toBe(STAGE1);
    expect(dec(g)?.kind).toBe('choose');
    const look = (card: string) => g.zone('p1', 'deck').find((c) => c.card === card)!.instance;
    expect(canPick(g, look(SHANDIAN))).toBe(true);
    expect(canPick(g, look(UPPER_YARD))).toBe(true);
    expect(canPick(g, look(V.c1))).toBe(false);
    pick(g, [look(UPPER_YARD)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([UPPER_YARD]);
    expect(deck(g, 'p1')).toHaveLength(6);
    expect(deck(g, 'p1').slice(0, 2)).toEqual([V.c4, V.c5]);
  });

  it('your own cost-1 Stage pays too', () => {
    const g = mk(STAGE1);
    playIt(g);
    accept(g);
    expect(g.zone('p1', 'stage')).toEqual([]);
    expect(deck(g, 'p1').at(-1)).toBe(STAGE1);
    expect(dec(g)?.kind).toBe('choose');
  });

  it('the cost may be declined: nothing is placed, nothing looked at', () => {
    const g = mk(undefined, STAGE1);
    playIt(g);
    decline(g);
    expect(g.zone('p2', 'stage')).toHaveLength(1);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(deck(g, 'p1')).toHaveLength(7);
  });

  it('with no cost-1 Stage on either field the [On Play] does nothing', () => {
    const g = mk();
    playIt(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p1', 'hand')).toEqual([]);
    expect(deck(g, 'p1')).toHaveLength(7);
  });
});
