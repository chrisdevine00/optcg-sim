/** OP02-085 Magellan. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, don, game, payDon, play, PLAIN_BLUE, V } from './helpers.ts';
import { dn, mk } from './helpers-op06g3.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'OP02-085';

describe('OP02-085 Magellan', () => {
  it('[On Play] DON!! -1: your opponent returns 1 DON!! from their field and chooses which (QA-OP02 Q61)', () => {
    const g = mk({ hand: [ID] }, { costArea: { active: 2, rested: 2 } });
    play(g, ID);
    accept(g);
    const deciders: string[] = [];
    while (dec(g)?.kind === 'choose') {
      deciders.push(dec(g)!.player);
      g.act(g.legal().find((a) => a.type === 'pick')!);
    }
    expect(deciders).toEqual(['p1', 'p2']); // you pay the cost, they choose theirs (Q61)
    expect(don(g, 'p1').deck).toBe(1); // the DON!! -1 cost
    expect(don(g, 'p2').deck).toBe(7);
    expect(don(g, 'p2').active + don(g, 'p2').rested).toBe(3);
  });

  it('a DON!! given to their Character may be the one returned (QA-OP02 Q60)', () => {
    const g = mk(
      { hand: [ID] },
      { costArea: dn(0), characters: [{ card: V.c1, don: 1 }], donDeck: 9 },
    );
    play(g, ID);
    accept(g);
    payDon(g);
    if (g.legal().some((a) => a.type === 'pick')) payDon(g);
    expect(don(g, 'p2')).toMatchObject({ given: 0, deck: 10 });
  });

  it('declining the DON!! -1 returns nothing, for either player', () => {
    const g = mk({ hand: [ID] }, { costArea: dn(3) });
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(0);
    expect(don(g, 'p2').deck).toBe(7);
  });

  it("[Opponent's Turn] when K.O.'d: your opponent returns 2 DON!! from their field", () => {
    const g = game(
      { leader: 'ST04-001', characters: [ID], costArea: dn(2) },
      { leader: PLAIN_BLUE, costArea: dn(5) },
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(g, 'p1', ID, 'p2');
    payDon(g);
    payDon(g);
    expect(don(g, 'p2')).toMatchObject({ active: 3, deck: 7 });
  });

  it('with only 1 DON!! on their field the opponent returns just that one', () => {
    const g = game(
      { leader: 'ST04-001', characters: [ID], costArea: dn(2) },
      { leader: PLAIN_BLUE, costArea: dn(1) },
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(g, 'p1', ID, 'p2');
    payDon(g);
    expect(don(g, 'p2')).toMatchObject({ active: 0, deck: 10 });
  });

  it("K.O.'d on your own turn the [Opponent's Turn] effect does not fire", () => {
    const g = mk({ characters: [ID], costArea: dn(2) }, { costArea: dn(5) });
    koBy(g, 'p1', ID, 'p1');
    expect(don(g, 'p2')).toMatchObject({ active: 5, deck: 5 });
  });
});
