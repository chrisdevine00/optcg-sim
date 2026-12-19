/** OP03-104 Shirley. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, option, passBlock, play, V } from './helpers.ts';
import { ca, mk, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-104';
const start = () => {
  const g = mk({ hand: [ID], life: [V.c1, V.c2, V.c3], costArea: ca(3) }, { life: [V.c4, V.c5] });
  play(g, ID);
  expectDecision(g, 'choose', 'p1');
  return g;
};
const bottom = (g: ReturnType<typeof start>) =>
  dec(g)!.options!.find((o) => /bottom/i.test(o.label))!.id;

describe('OP03-104 Shirley', () => {
  it('[On Play] offers your Life, the opponent Life, or neither ("up to 1")', () => {
    const g = start();
    expect(
      dec(g)!
        .options!.map((o) => o.id)
        .sort(),
    ).toEqual(['none', 'opponent', 'you']);
  });

  it('looking at your top Life card and placing it at the bottom moves it there', () => {
    const g = start();
    option(g, 'you');
    option(g, bottom(g));
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c2, V.c3, V.c1]);
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c4, V.c5]);
  });

  it("looking at the opponent's top Life card and placing it at the bottom moves theirs only", () => {
    const g = start();
    option(g, 'opponent');
    option(g, bottom(g));
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c5, V.c4]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
  });

  it('placing it back at the top leaves the order; choosing not to look changes nothing', () => {
    const g = start();
    option(g, 'you');
    option(g, dec(g)!.options!.find((o) => /top/i.test(o.label))!.id);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
    const h = start();
    option(h, 'none');
    expectDecision(h, 'main', 'p1');
    expect(zoneIds(h, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
  });

  it('[Blocker]: it can be declared as the blocker of an attack', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c7] }, { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    expectDecision(g, 'block', 'p1');
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(true);
    passBlock(g);
  });
});
