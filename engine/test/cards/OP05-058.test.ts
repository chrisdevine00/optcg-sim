/** OP05-058 It's a Waste of Human Life!! */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  damageWithP2,
  dec,
  expectDecision,
  hand,
  mk,
  pick,
  play,
  times,
  V,
} from './helpers-op05g3.ts';

const ID = 'OP05-058';
const cardsOf = (g: ReturnType<typeof mk>, p: 'p1' | 'p2', z: 'characters' | 'trash' | 'deck') =>
  g.zone(p, z).map((c) => c.card);

describe("OP05-058 It's a Waste of Human Life!!", () => {
  const start = () =>
    mk(
      { hand: [ID, ...times(6, BLUE)], characters: [V.c2, V.c4] },
      { characters: [V.c3, V.c5], hand: times(7, V.c1) },
    );

  it("[Main]: places every Character with cost 3 or less (both sides) at the bottom of the owner's deck", () => {
    const g = start();
    play(g, ID);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([V.c4]);
    expect(cardsOf(g, 'p2', 'characters')).toEqual([V.c5]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c2);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c3);
  });
  it('Q23: then each player trashes down to 5, the turn player first', () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'choose', 'p1'); // 6 in hand after playing: trash 1
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(hand(g, 'p1')).toHaveLength(5);
    expectDecision(g, 'choose', 'p2'); // 7 in hand: trash 2
    pick(g, [g.find('p2', 'hand', V.c1, 0)]);
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c1, 0)]);
    expect(hand(g, 'p2')).toHaveLength(5);
    expect(dec(g)?.kind).toBe('main');
  });
  it('Q24: with 2 Characters to place, each owner orders their own, the turn player first', () => {
    const g = mk({ hand: [ID], characters: [V.c1, V.c2] }, { characters: [V.c3, V.c2] });
    play(g, ID);
    expectDecision(g, 'order', 'p1');
    g.act(g.legal().find((a) => a.type === 'order')!);
    expectDecision(g, 'order', 'p2');
    g.act(g.legal().find((a) => a.type === 'order')!);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
  it('no discard when each hand is already 5 or fewer', () => {
    const g = mk({ hand: [ID, ...times(2, BLUE)] }, { hand: times(5, V.c1) });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p2')).toHaveLength(5);
  });
  it('[Trigger]: places every Character with cost 2 or less, the opponent (turn player) first', () => {
    const g = damageWithP2(ID, { characters: [V.c2, V.c3] }, [V.c7, V.c1, V.c3]);
    g.act({ type: 'trigger', activate: true });
    expect(cardsOf(g, 'p1', 'characters')).toEqual([V.c3]);
    expect(cardsOf(g, 'p2', 'characters').sort()).toEqual([V.c3, V.c7].sort());
  });
});
