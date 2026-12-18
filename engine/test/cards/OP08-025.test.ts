/** OP08-025 Shishilian. */
import { describe, expect, it } from 'vitest';
import { dec, none, play, V } from './helpers.ts';
import { canPick, choose, mk, RED, rested } from './helpers-op08g2.ts';

const ID = 'OP08-025';
const board = () => mk(RED, { hand: [ID] }, { characters: [rested(V.c3), rested(V.c4), V.c2] });
const isRested = (g: ReturnType<typeof board>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('OP08-025 Shishilian', () => {
  it('[On Play]: an opposing rested Character with cost 3 or less skips its next Refresh Phase', () => {
    const g = board();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // active
    choose(g, g.find('p2', 'characters', V.c3));
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(true);
    expect(isRested(g, V.c4)).toBe(false);
  });

  it('"up to 1": may choose nobody', () => {
    const g = board();
    play(g, ID);
    none(g);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(false);
  });

  it('the Refresh Phase after the next one is normal', () => {
    const g = board();
    play(g, ID);
    choose(g, g.find('p2', 'characters', V.c3));
    for (let i = 0; i < 3; i++) g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(false);
  });

  it('with no qualifying Character nothing is asked', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });
});
