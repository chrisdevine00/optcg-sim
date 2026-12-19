/** OP06-063 Vinsmoke Sora. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, none, pick, play } from './helpers.ts';
import { canPick, dn, mk, V } from './helpers-op06g3.ts';

const ID = 'OP06-063';
const YONJI = 'OP06-066'; // {The Vinsmoke Family}, 2000
const BIG_NIJI = 'OP06-065'; // {The Vinsmoke Family}, 6000
const start = (mine: number, theirs: number) =>
  mk(
    { hand: [ID, V.c1], costArea: dn(mine), trash: [YONJI, BIG_NIJI, V.c2] },
    { costArea: dn(theirs) },
  );
const run = (g: ReturnType<typeof start>) => {
  play(g, ID);
  accept(g);
  pick(g, [g.find('p1', 'hand', V.c1)]);
};
const hand = (g: ReturnType<typeof start>) => g.zone('p1', 'hand').map((c) => c.card);

describe('OP06-063 Vinsmoke Sora', () => {
  it('[On Play] trash 1 card: with no more DON!! than the opponent, adds a {The Vinsmoke Family} Character with 4000 power or less from the trash to your hand', () => {
    const g = start(5, 5);
    run(g);
    expect(canPick(g, g.find('p1', 'trash', BIG_NIJI))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', V.c2))).toBe(false);
    pick(g, [g.find('p1', 'trash', YONJI)]);
    expect(hand(g)).toEqual([YONJI]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(V.c1);
  });

  it('with more DON!! than the opponent the card is still trashed (the If is after the colon) and nothing is added', () => {
    const g = start(6, 5);
    run(g);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g)).toEqual([]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(V.c1);
  });

  it('"up to 1": the card may be left in the trash', () => {
    const g = start(4, 5);
    run(g);
    none(g);
    expect(hand(g)).toEqual([]);
  });

  it('"You may": declining trashes nothing and adds nothing', () => {
    const g = start(5, 5);
    play(g, ID);
    decline(g);
    expect(hand(g)).toEqual([V.c1]);
    expect(g.zone('p1', 'trash')).toHaveLength(3);
  });

  it('with no other card in hand the trash cost cannot be paid', () => {
    const g = mk({ hand: [ID], costArea: dn(5), trash: [YONJI] }, { costArea: dn(5) });
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
  });
});
