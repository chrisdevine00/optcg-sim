/**
 * OP08-071 Count Niwatori (Character, Purple, cost 6, 7000, Counter +1000, Strike, Big Mom Pirates).
 *
 * Card text: "[Opponent's Turn] [On K.O.] DON!! −1 (You may return the specified number of DON!! cards
 * from your field to your DON!! deck.): Play up to 1 [Baron Tamago] with a cost of 4 or less from
 * your deck. Then, shuffle your deck."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  choiceCards,
  chooseNone,
  decline,
  donOf,
  hasEvent,
  LEAD,
  offered,
  payDon,
  RED,
  side,
  theirTurn,
  choices,
} from './kit.ts';
import { BM, charsOf, deckOf, LD, NO, pickCard, strike, WB } from './helpers-op08-ind-g3.ts';

const NIW = BM.niwatori;

function game(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(LD.kaido, NO.gordon1, {
      characters: [{ card: NIW, rested: true }],
      deck: [NO.sai2, BM.tamago, BM.hiyoko, BM.tamagoYellow4, ...Array(8).fill(NO.gordon1)],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
  );
  strike(g, g.find('p2', 'characters', WB.thatch6), g.find('p1', 'characters', NIW));
  return g;
}

function use(g: ReturnType<typeof game>) {
  if (offered(g, 'p1')) accept(g);
  payDon(g, 1);
}

describe('OP08-071 Count Niwatori: [Opponent’s Turn] [On K.O.] DON!! −1: play a [Baron Tamago] cost <= 4 from the deck, then shuffle', () => {
  it('happy path: a [Baron Tamago] (cost 3) is played from the deck, 1 DON!! returned', () => {
    const g = game();
    use(g);
    pickCard(g, BM.tamago);
    expect(charsOf(g)).toEqual([BM.tamago]);
    expect(deckOf(g)).toHaveLength(11);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('a [Baron Tamago] with cost 4 (a different card with the same name) is also offered; Viscount Hiyoko is not', () => {
    const g = game();
    use(g);
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([BM.tamago, BM.tamagoYellow4].sort());
    expect(choiceCards(g)).not.toContain(BM.hiyoko);
  });

  it('after playing, the deck is shuffled', () => {
    const g = game();
    use(g);
    pickCard(g, BM.tamago);
    expect(hasEvent(g, 'Shuffled', { player: 'p1' })).toBe(true);
  });

  it('"up to 1": choosing none plays nothing but the DON!! −1 was paid and the deck is shuffled', () => {
    const g = game();
    use(g);
    chooseNone(g);
    expect(charsOf(g)).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(8);
    expect(hasEvent(g, 'Shuffled', { player: 'p1' })).toBe(true);
  });

  it('declining the DON!! −1: nothing returned, nothing played, deck not shuffled', () => {
    const g = game();
    if (offered(g, 'p1')) decline(g);
    expect(donOf(g, 'p1').deck).toBe(7);
    expect(charsOf(g)).toEqual([]);
    expect(hasEvent(g, 'Shuffled', { player: 'p1' })).toBe(false);
  });

  it('no [Baron Tamago] in the deck: nothing is played', () => {
    const g = game({ deck: [NO.sai2, BM.hiyoko, ...Array(8).fill(NO.gordon1)] });
    use(g);
    expect(charsOf(g)).toEqual([]);
  });

  it('the Tamago is played without paying its cost (no DON!! rested)', () => {
    const g = game();
    use(g);
    pickCard(g, BM.tamago);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
  });

  it('it does not fire when Niwatori is not K.O.d (another Character of yours is)', () => {
    const g = theirTurn(
      side(LD.kaido, NO.gordon1, {
        characters: [NIW, { card: NO.sai2, rested: true }],
        deck: [BM.tamago, ...Array(8).fill(NO.gordon1)],
        costArea: { active: 3, rested: 0 },
      }),
      side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
    );
    strike(g, g.find('p2', 'characters', WB.thatch6), g.find('p1', 'characters', NO.sai2));
    expect(offered(g, 'p1')).toBe(false);
    expect(charsOf(g)).toEqual([NIW]);
  });
});
