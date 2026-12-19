/** OP06-076 Hitokiri Kamazo. */
import { describe, expect, it } from 'vitest';
import { accept, dec, none, payDon, pick, play } from './helpers.ts';
import { canPick, dn, mk, plant, V } from './helpers-op06g3.ts';
import { game } from './helpers.ts';

const ID = 'OP06-076';
const start = (extra: object = {}) =>
  mk({ characters: [ID], costArea: dn(8), ...extra }, { characters: [V.c1, V.c2, V.c3] });
const returnDon = (g: ReturnType<typeof start>, n = 1) => plant(g, 'p1', { returnDon: { n } });
const opp = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP06-076 Hitokiri Kamazo', () => {
  it('[Your Turn] when a DON!! card on your field is returned to your DON!! deck: K.O. up to 1 opposing Character with a cost of 2 or less', () => {
    const g = start();
    returnDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(opp(g)).toEqual([V.c1, V.c3]);
  });

  it('[Once Per Turn]: a second return in the same turn does not K.O. again', () => {
    const g = start();
    returnDon(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    const h = g;
    h.act({ type: 'activate', card: h.leader('p1'), ability: 'planted' } as never);
    expect(dec(h)?.kind).toBe('main');
    expect(opp(h)).toEqual([V.c1, V.c3]);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = start();
    returnDon(g);
    none(g);
    expect(opp(g)).toEqual([V.c1, V.c2, V.c3]);
  });

  it('a "DON!! -1" cost counts as a return: Count Battler (OP06-075) played next to it fires it', () => {
    const g = mk(
      { hand: ['OP06-075'], characters: [ID], costArea: dn(8) },
      { characters: [V.c1, V.c3] },
    );
    play(g, 'OP06-075');
    accept(g);
    payDon(g);
    // The [On Play] resolves first (its rest), then Kamazo's [Once Per Turn] K.O. for the DON!! returned.
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(opp(g)).toEqual([V.c3]);
  });

  it("not on the opponent's turn: a return of your DON!! by the opponent's effect does nothing", () => {
    const g = game(
      { leader: 'ST04-001', characters: [ID], costArea: dn(8) },
      { leader: 'ST04-001', characters: [V.c1], costArea: dn(5) },
      { turn: 4, activePlayer: 'p2' },
    );
    plant(g, 'p2', { returnDon: { n: 1, player: 'opponent' } });
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1]);
  });
});
