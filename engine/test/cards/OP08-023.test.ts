/** OP08-023 Carrot. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { attackLeader, canPick, finishBattle, mk, rested } from './helpers-op08g1.ts';

const ID = 'OP08-023';
const opp = { characters: [rested(V.c5), rested(V.c7), V.c4] };

describe('OP08-023 Carrot', () => {
  it('[On Play]: the chosen rested Character does not become active in the opponent next Refresh Phase', () => {
    const g = mk({ hand: [ID] }, opp);
    play(g, ID);
    const keep = g.find('p2', 'characters', V.c5);
    const free = g.find('p2', 'characters', V.c7);
    pick(g, [keep]);
    g.act({ type: 'endTurn' });
    expect(g.card(keep).rested).toBe(true);
    expect(g.card(free).rested).toBe(false);
  });

  it('only a rested Character with cost 7 or less is a candidate (7 is the boundary)', () => {
    const g = mk({ hand: [ID] }, opp);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // active
  });

  it('[When Attacking] does the same, and "up to 1" may be declined', () => {
    const g = mk({ characters: [ID] }, opp);
    attackLeader(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c7)]);
    const g2 = mk({ characters: [ID] }, opp);
    attackLeader(g2, g2.find('p1', 'characters', ID));
    none(g2);
    for (const x of [g, g2]) {
      finishBattle(x);
      x.act({ type: 'endTurn' });
    }
    expect(g.card(g.find('p2', 'characters', V.c7)).rested).toBe(true);
    expect(g2.card(g2.find('p2', 'characters', V.c7)).rested).toBe(false);
  });

  it('only the chosen Character is held: another rested Character becomes active as usual', () => {
    const g = mk({ hand: [ID] }, opp);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', V.c7)).rested).toBe(true);
  });
});
