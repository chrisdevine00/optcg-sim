/** OP08-090 Hamlet. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import { canPick, ids, mk, V } from './helpers-op08g4.ts';

const ID = 'OP08-090';
const SMILE2 = V.c2; // Dobon, {SMILE}, cost 2
const SMILE3 = V.c3; // Solitaire, {SMILE}, cost 3
const NOT_SMILE = 'OP04-077'; // Ideo, cost 2, not {SMILE}

describe('OP08-090 Hamlet', () => {
  it('[On Play]: plays a {SMILE} Character with cost 2 or less from the trash', () => {
    const g = mk({ hand: [ID], trash: [SMILE2] });
    play(g, ID);
    pick(g, [g.find('p1', 'trash', SMILE2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID, SMILE2]);
    expect(ids(g, 'p1', 'trash')).toEqual([]);
  });

  it('cost 3 and non-{SMILE} cards are not offered', () => {
    const g = mk({ hand: [ID], trash: [SMILE2, SMILE3, NOT_SMILE] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'trash', SMILE2))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', SMILE3))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', NOT_SMILE))).toBe(false);
  });

  it('"up to 1": may play nothing', () => {
    const g = mk({ hand: [ID], trash: [SMILE2] });
    play(g, ID);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(ids(g, 'p1', 'trash')).toEqual([SMILE2]);
  });

  it('with no candidate in the trash nothing is played', () => {
    const g = mk({ hand: [ID], trash: [SMILE3] });
    play(g, ID);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
