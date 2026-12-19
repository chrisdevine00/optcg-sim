/** OP01-049 Bepo. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, hand } from './helpers.ts';
import { attackLeader, canPick, HP, mk, V } from './helpers-op01g3.ts';

const ID = 'OP01-049';
const HAND = [HP.c4, HP.bepo, HP.c5, V.c1];
const start = (don = 1, chars: string[] = []) =>
  mk({ characters: [{ card: ID, don }, ...chars], hand: HAND });
const names = (g: ReturnType<typeof start>) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP01-049 Bepo', () => {
  it('[DON!! x1][When Attacking] plays a {Heart Pirates} Character with a cost of 4 or less, other than [Bepo]', () => {
    const g = start();
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p1', 'hand', HP.c4))).toBe(true); // cost 4: the boundary
    expect(canPick(g, g.find('p1', 'hand', HP.bepo))).toBe(false); // named [Bepo]
    expect(canPick(g, g.find('p1', 'hand', HP.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // not {Heart Pirates}
    pick(g, [g.find('p1', 'hand', HP.c4)]);
    expect(names(g)).toEqual([ID, HP.c4]);
    expect(hand(g, 'p1')).not.toContain(HP.c4);
  });

  it('"up to 1": may play nothing', () => {
    const g = start();
    attackLeader(g, g.find('p1', 'characters', ID));
    none(g);
    expect(names(g)).toEqual([ID]);
  });

  it('without a DON!! card given nothing happens', () => {
    const g = start(0);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(names(g)).toEqual([ID]);
  });

  it('QA-OP01 Q33: with 5 Characters Bepo may be trashed for the new one and the battle ends', () => {
    const g = start(1, [V.c1, V.c1, V.c1, V.c1]);
    const bepo = g.find('p1', 'characters', ID);
    attackLeader(g, bepo);
    pick(g, [g.find('p1', 'hand', HP.c4)]);
    // The field is full: trash Bepo.
    pick(g, [bepo]);
    expect(names(g)).not.toContain(ID);
    expect(names(g)).toContain(HP.c4);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(ID);
    expect(dec(g)?.kind).toBe('main');
  });
});
