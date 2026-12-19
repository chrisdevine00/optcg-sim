/** OP04-084 Stussy. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, trash, V } from './helpers.ts';
import { canPick, mk, OTHER_LEADER } from './helpers-op04g4.ts';

const ID = 'OP04-084';
const JERRY = 'OP03-084'; // {CP6} Character, cost 2
const NERO = 'OP03-087'; // {CP9} Character, cost 3
const start = (deck: string[]) => mk({ leader: OTHER_LEADER, hand: [ID], deck });

describe('OP04-084 Stussy', () => {
  it('[On Play] look at 3, play a {CP} Character with cost 2 or less, trash the rest', () => {
    const g = start([NERO, JERRY, V.c1, V.c2]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', JERRY))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', NERO))).toBe(false); // cost 3
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false); // not {CP}
    pick(g, [g.find('p1', 'deck', JERRY)]);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([ID, JERRY].sort());
    expect(trash(g, 'p1').sort()).toEqual([NERO, V.c1].sort());
    expect(g.zone('p1', 'deck')).toHaveLength(1);
  });

  it('another [Stussy] is not eligible', () => {
    const g = start([ID, V.c1, V.c2]);
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(0);
    g.act({ type: 'done' });
    expect(trash(g, 'p1')).toHaveLength(3);
  });

  it('"up to 1": may play nothing; all 3 cards are trashed', () => {
    const g = start([JERRY, V.c1, V.c2, V.c3]);
    play(g, ID);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(trash(g, 'p1')).toHaveLength(3);
  });

  it('only the top 3 cards are looked at', () => {
    const g = start([V.c1, V.c2, V.c3, JERRY]);
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    g.act({ type: 'done' });
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([JERRY]);
  });

  it('a {CP} Character is played onto the field (not to the hand)', () => {
    const g = start([JERRY, V.c1, V.c2]);
    play(g, ID);
    pick(g, [g.find('p1', 'deck', JERRY)]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
  });
});
