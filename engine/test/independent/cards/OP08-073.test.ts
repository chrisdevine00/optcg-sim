/**
 * OP08-073 Viscount Hiyoko (Character, Purple, cost 5, 6000, Counter +1000, Strike, Big Mom Pirates).
 *
 * Card text: "[Opponent's Turn] [On K.O.] DON!! −1 (You may return the specified number of DON!! cards
 * from your field to your DON!! deck.): Play up to 1 [Count Niwatori] with a cost of 6 or less from
 * your deck. Then, shuffle your deck."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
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

const HIY = BM.hiyoko;

function game(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(LD.kaido, NO.gordon1, {
      characters: [{ card: HIY, rested: true }],
      deck: [NO.sai2, BM.niwatori, BM.tamago, BM.biscuit, ...Array(8).fill(NO.gordon1)],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
  );
  strike(g, g.find('p2', 'characters', WB.thatch6), g.find('p1', 'characters', HIY));
  return g;
}

function use(g: ReturnType<typeof game>) {
  if (offered(g, 'p1')) accept(g);
  payDon(g, 1);
}

describe('OP08-073 Viscount Hiyoko: [Opponent’s Turn] [On K.O.] DON!! −1: play a [Count Niwatori] cost <= 6 from the deck, then shuffle', () => {
  it('happy path: [Count Niwatori] (cost 6) is played from the deck, 1 DON!! returned', () => {
    const g = game();
    use(g);
    pickCard(g, BM.niwatori);
    expect(charsOf(g)).toEqual([BM.niwatori]);
    expect(deckOf(g)).toHaveLength(11);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('only [Count Niwatori] is offered, not other Big Mom Pirates cards in the deck', () => {
    const g = game();
    use(g);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([BM.niwatori]);
  });

  it('the deck is shuffled afterwards', () => {
    const g = game();
    use(g);
    pickCard(g, BM.niwatori);
    expect(hasEvent(g, 'Shuffled', { player: 'p1' })).toBe(true);
  });

  it('"up to 1": choosing none plays nothing; the DON!! −1 is paid, the deck shuffled', () => {
    const g = game();
    use(g);
    chooseNone(g);
    expect(charsOf(g)).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(8);
    expect(hasEvent(g, 'Shuffled', { player: 'p1' })).toBe(true);
  });

  it('declining the cost: no DON!! returned, no Niwatori, no shuffle', () => {
    const g = game();
    if (offered(g, 'p1')) decline(g);
    expect(donOf(g, 'p1').deck).toBe(7);
    expect(charsOf(g)).toEqual([]);
    expect(hasEvent(g, 'Shuffled', { player: 'p1' })).toBe(false);
  });

  it('no [Count Niwatori] in the deck: nothing is played', () => {
    const g = game({ deck: [NO.sai2, BM.tamago, ...Array(8).fill(NO.gordon1)] });
    use(g);
    expect(charsOf(g)).toEqual([]);
  });

  it('the Niwatori is played without paying its cost of 6', () => {
    const g = game();
    use(g);
    pickCard(g, BM.niwatori);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
  });

  it('it does not fire when Hiyoko is not K.O.d', () => {
    const g = theirTurn(
      side(LD.kaido, NO.gordon1, {
        characters: [HIY, { card: NO.sai2, rested: true }],
        deck: [BM.niwatori, ...Array(8).fill(NO.gordon1)],
        costArea: { active: 3, rested: 0 },
      }),
      side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
    );
    strike(g, g.find('p2', 'characters', WB.thatch6), g.find('p1', 'characters', NO.sai2));
    expect(offered(g, 'p1')).toBe(false);
    expect(charsOf(g)).toEqual([HIY]);
  });
});
