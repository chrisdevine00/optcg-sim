/** OP08-024 Concelot. */
import { describe, expect, it } from 'vitest';
import { none, V } from './helpers.ts';
import {
  attackLeader,
  canPick,
  choose,
  finishBattle,
  kind,
  mk,
  RED,
  rested,
} from './helpers-op08g2.ts';

const ID = 'OP08-024';
const board = () =>
  mk(RED, { characters: [ID] }, { characters: [rested(V.c4), rested(V.c5), V.c2] });
const isRested = (g: ReturnType<typeof board>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('OP08-024 Concelot', () => {
  it('[When Attacking]: an opposing rested Character with cost 4 or less skips its next Refresh Phase', () => {
    const g = board();
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // active
    choose(g, g.find('p2', 'characters', V.c4));
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c4)).toBe(true);
    expect(isRested(g, V.c5)).toBe(false);
  });

  it('"up to 1": may choose nobody', () => {
    const g = board();
    attackLeader(g, g.find('p1', 'characters', ID));
    none(g);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c4)).toBe(false);
  });

  it('only the next Refresh Phase', () => {
    const g = board();
    attackLeader(g, g.find('p1', 'characters', ID));
    choose(g, g.find('p2', 'characters', V.c4));
    finishBattle(g);
    for (let i = 0; i < 3; i++) g.act({ type: 'endTurn' });
    expect(isRested(g, V.c4)).toBe(false);
  });

  it('does nothing when not attacking (no effect on play or at rest)', () => {
    const g = board();
    expect(kind(g)).toBe('main');
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c4)).toBe(false);
  });
});
