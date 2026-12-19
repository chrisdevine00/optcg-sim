/** OP01-059 BE-BENG!!. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, hand, none, pick, play, trash } from './helpers.ts';
import { canHit, canPick, mk, restedCard, V, WANO } from './helpers-op01g3.ts';

const ID = 'OP01-059';
const start = () =>
  mk(
    {
      hand: [ID, WANO.c3, V.c1],
      characters: [restedCard(WANO.c1), restedCard(WANO.c7), restedCard(V.c3)],
    },
    {},
  );
const rested = (g: ReturnType<typeof start>, c: string) =>
  g.card(g.find('p1', 'characters', c)).rested;

describe('OP01-059 BE-BENG!!', () => {
  it('[Main] trash 1 {Land of Wano} card from hand: sets up to 1 {Land of Wano} Character with a cost of 3 or less as active', () => {
    const g = start();
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'hand', WANO.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // not {Land of Wano}
    pick(g, [g.find('p1', 'hand', WANO.c3)]);
    expect(canPick(g, g.find('p1', 'characters', WANO.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', WANO.c7))).toBe(false); // cost 7
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // not {Land of Wano}
    pick(g, [g.find('p1', 'characters', WANO.c1)]);
    expect(rested(g, WANO.c1)).toBe(false);
    expect(rested(g, WANO.c7)).toBe(true);
    expect(trash(g, 'p1')).toContain(WANO.c3);
  });

  it('QA-OP01 Q42: the Character set active may attack again', () => {
    const g = start();
    const c = g.find('p1', 'characters', WANO.c1);
    expect(canHit(g, c, g.leader('p2'))).toBe(false); // rested
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', WANO.c3)]);
    pick(g, [c]);
    expect(canHit(g, c, g.leader('p2'))).toBe(true);
  });

  it('"You may": declining the cost trashes nothing and sets nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toContain(WANO.c3);
    expect(rested(g, WANO.c1)).toBe(true);
  });

  it('"up to 1": may set nobody (the card is still trashed)', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', WANO.c3)]);
    none(g);
    expect(rested(g, WANO.c1)).toBe(true);
    expect(trash(g, 'p1')).toContain(WANO.c3);
    expect(dec(g)?.kind).toBe('main');
  });
});
