/** OP08-071 Count Niwatori. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, don, none, payDon, pick, trash, V } from './helpers.ts';
import { canPick, koBy } from './helpers-w3s.ts';
import { deckOf, idsOf, mk } from './helpers-op08g3.ts';

const ID = 'OP08-071';
const TAMAGO = 'OP08-070'; // [Baron Tamago], cost 3
const HIYOKO = 'OP08-073'; // cost 5
const start = (own = false) =>
  mk(
    { characters: [ID], deck: deckOf([V.c1, TAMAGO, V.c2]), costArea: { active: 3, rested: 0 } },
    {},
    own ? {} : { turn: 4, activePlayer: 'p2' },
  );

describe('OP08-071 Count Niwatori', () => {
  it("[Opponent's Turn] [On K.O.] DON!! −1: plays up to 1 [Baron Tamago] with a cost of 4 or less from your deck, then shuffles", () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'deck', TAMAGO))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', TAMAGO)]);
    expect(idsOf(g, 'p1', 'characters')).toEqual([TAMAGO]);
    expect(idsOf(g, 'p1', 'deck')).toHaveLength(12);
    expect(idsOf(g, 'p1', 'deck')).not.toContain(TAMAGO);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(0);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
  });

  it('"up to 1": may play nothing; the deck is still shuffled', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    none(g);
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(0);
  });

  it('"You may": declining does nothing and does not shuffle', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(dec(g)?.kind).toBe('main');
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(g.eventsOfType('Shuffled')).toHaveLength(0);
    expect(don(g, 'p1').deck).toBe(7);
  });

  it('only a card named [Baron Tamago]: another card is not a candidate', () => {
    const g = mk(
      { characters: [ID], deck: deckOf([HIYOKO]), costArea: { active: 3, rested: 0 } },
      {},
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'deck', HIYOKO))).toBe(false);
  });

  it("only on the opponent's turn: a K.O. on your own turn does nothing", () => {
    const g = start(true);
    koBy(g, 'p1', ID, 'p2');
    expect(dec(g)?.kind).toBe('main');
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(don(g, 'p1').deck).toBe(7);
  });
});
