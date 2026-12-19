/** OP01-040 Kin'emon. */
import { describe, expect, it } from 'vitest';
import { dec, hand, none, pick, play } from './helpers.ts';
import {
  AKAZAYA,
  attackLeader,
  canPick,
  inert,
  mk,
  mkOden,
  restedCard,
  V,
  WANO,
} from './helpers-op01g2.ts';

const ID = 'OP01-040';
const HAND = [ID, AKAZAYA.c2, AKAZAYA.c5, V.c1, WANO.c1];

describe("OP01-040 Kin'emon", () => {
  it('[On Play] with [Kouzuki Oden] as Leader: plays up to 1 {The Akazaya Nine} Character with cost 3 or less from your hand', () => {
    const g = mkOden({ hand: HAND });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', AKAZAYA.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', AKAZAYA.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // not {The Akazaya Nine}
    expect(canPick(g, g.find('p1', 'hand', WANO.c1))).toBe(false); // {Land of Wano} only
    pick(g, [g.find('p1', 'hand', AKAZAYA.c2)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, AKAZAYA.c2]);
    expect(hand(g, 'p1')).not.toContain(AKAZAYA.c2);
  });

  it('"up to 1": may play nothing', () => {
    const g = mkOden({ hand: HAND });
    play(g, ID);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('QA-OP01 Q26: with another Leader it can be played and the [On Play] does nothing', () => {
    const g = mk({ hand: HAND });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('with [Kouzuki Oden] but no card to play the pick is asked at max 0 and nothing is played', () => {
    const g = mkOden({ hand: [ID, V.c1] });
    play(g, ID);
    expect(dec(g)).toMatchObject({ kind: 'choose', max: 0 });
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  describe('[DON!! x1][When Attacking][Once Per Turn]: set up to 1 {The Akazaya Nine} Character with cost 3 or less as active', () => {
    const start = (don = 1) => {
      const g = mk({
        characters: [
          { card: ID, don },
          restedCard(AKAZAYA.c2),
          restedCard(AKAZAYA.c5),
          restedCard(WANO.c1),
        ],
      });
      inert(g);
      return g;
    };
    const rested = (g: ReturnType<typeof start>, c: string) =>
      g.card(g.find('p1', 'characters', c)).rested;

    it('sets a rested Akazaya Nine Character of cost 3 or less active', () => {
      const g = start();
      attackLeader(g, g.find('p1', 'characters', ID));
      expect(canPick(g, g.find('p1', 'characters', AKAZAYA.c2))).toBe(true);
      expect(canPick(g, g.find('p1', 'characters', AKAZAYA.c5))).toBe(false);
      expect(canPick(g, g.find('p1', 'characters', WANO.c1))).toBe(false);
      pick(g, [g.find('p1', 'characters', AKAZAYA.c2)]);
      expect(rested(g, AKAZAYA.c2)).toBe(false);
      expect(rested(g, AKAZAYA.c5)).toBe(true);
    });

    it('"up to 1": may choose nobody; without a DON!! card given nothing happens', () => {
      const g = start();
      attackLeader(g, g.find('p1', 'characters', ID));
      none(g);
      expect(rested(g, AKAZAYA.c2)).toBe(true);
      const h = start(0);
      attackLeader(h, h.find('p1', 'characters', ID));
      expect(dec(h)?.kind).toBe('block');
    });
  });
});
