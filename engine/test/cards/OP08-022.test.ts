/** OP08-022 Inuarashi. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { canPick, kind, mk, MINKS_L, RED, rested } from './helpers-op08g2.ts';

const ID = 'OP08-022';
const board = (leader: string) =>
  mk(
    leader,
    { hand: [ID] },
    { characters: [rested(V.c3), rested(V.c5), rested(V.c4), rested(V.c6), V.c2] },
  );
const isRested = (g: ReturnType<typeof board>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('OP08-022 Inuarashi', () => {
  it('[On Play] with a {Minks} Leader: up to 2 rested opposing Characters with cost 5 or less skip their next Refresh Phase', () => {
    const g = board(MINKS_L);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // cost 6
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // not rested
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c3), g.find('p2', 'characters', V.c5)]);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(true);
    expect(isRested(g, V.c5)).toBe(true);
    expect(isRested(g, V.c4)).toBe(false); // not chosen
    expect(isRested(g, V.c6)).toBe(false);
  });

  it('only the next Refresh Phase', () => {
    const g = board(MINKS_L);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(false);
  });

  it('"up to": may choose nobody', () => {
    const g = board(MINKS_L);
    play(g, ID);
    none(g);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(false);
  });

  it('must not fire without a {Minks} Leader', () => {
    const g = board(RED);
    play(g, ID);
    expect(kind(g)).toBe('main');
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(false);
  });
});
