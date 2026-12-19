/**
 * EB01-043 Spandine (Character, Black, cost 3, 2000, Counter +1000, {Wisdom}, {CP9}).
 * "[On Play] You may place 3 cards with a type including "CP" from your trash at the bottom of your
 *  deck in any order: Play up to 1 Character card with a type including "CP" and a cost of 4 or
 *  less other than [Spandine] from your trash rested."
 */
import { describe, expect, it } from 'vitest';
import {
  anyOrder,
  chars,
  choices,
  choose,
  chooseNone,
  deckCount,
  decline,
  game,
  hand,
  kind,
  LD,
  offeredCards,
  play,
  trash,
  VN,
  yesIfAsked,
} from './helpers-eb01-ind-g2.ts';

const SP = 'EB01-043';
const CP9_3 = VN.cp3; // Nero, cost 3
const CP9_4 = VN.cp4; // Kumadori, cost 4
const CP9_5 = VN.cp5; // Jabra, cost 5
const CP6_2 = VN.cp6; // Jerry (CP6), cost 2

function spandine(trashCards: string[], p1: Record<string, unknown> = {}) {
  const g = game(LD.cp9, { hand: [SP], trash: trashCards, ...p1 });
  play(g, g.find('p1', 'hand', SP));
  return g;
}

/** Accept the "you may" and pick exactly these 3 trash cards (by card id, first copy of each) as the cost. */
function payCost(g: ReturnType<typeof spandine>, cards: string[]) {
  expect(yesIfAsked(g)).toBe(true);
  const picked = cards.map((c, i) =>
    g.find('p1', 'trash', c, cards.slice(0, i).filter((x) => x === c).length),
  );
  // With exactly 3 candidates the engine may take them without asking.
  if (kind(g) === 'choose') choose(g, picked);
  anyOrder(g);
}

describe('EB01-043 Spandine', () => {
  it('[On Play]: places 3 CP cards from the trash at the bottom of the deck, then plays a CP Character from the trash rested', () => {
    const g = spandine([CP6_2, CP6_2, CP9_3, CP9_4]);
    const deckBefore = deckCount(g);
    payCost(g, [CP6_2, CP6_2, CP9_3]);
    expect(deckCount(g)).toBe(deckBefore + 3);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'trash', CP9_4)]);
    const k = g.find('p1', 'characters', CP9_4);
    expect(g.card(k).rested).toBe(true);
    expect(chars(g)).toEqual([CP9_4, SP].sort());
    expect(trash(g)).toEqual([]);
  });

  it('the 3 placed cards end up at the bottom of the deck (the top is unchanged)', () => {
    const g = spandine([CP6_2, CP6_2, CP9_3, CP9_4]);
    const top = g.zone('p1', 'deck')[0]!.card;
    payCost(g, [CP6_2, CP6_2, CP9_3]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck[0]).toBe(top);
    expect(deck.slice(-3).sort()).toEqual([CP6_2, CP6_2, CP9_3].sort());
  });

  it('only a Character with cost 4 or less is offered (Jabra cost 5 is not)', () => {
    const g = spandine([CP6_2, CP6_2, CP9_3, CP9_4, CP9_5]);
    payCost(g, [CP6_2, CP6_2, CP9_3]);
    expect(offeredCards(g)).toEqual([CP9_4]);
  });

  it('"other than [Spandine]": a Spandine in the trash is not offered (but may be placed as part of the cost)', () => {
    const g = spandine([SP, CP6_2, CP6_2, CP9_3]);
    payCost(g, [CP6_2, CP6_2, CP9_3]);
    expect(offeredCards(g)).toEqual([]);
    expect(trash(g)).toEqual([SP]);
  });

  it('cards without "CP" in the type cannot pay the cost: with only 2 CP cards in the trash the effect is not offered', () => {
    const g = spandine([CP6_2, CP9_3, VN.c2, VN.c3]);
    expect(kind(g)).toBe('main');
    expect(trash(g)).toHaveLength(4);
    expect(chars(g)).toEqual([SP]);
  });

  it('only CP cards can be picked for the cost: a non-CP card in the trash cannot be chosen', () => {
    const g = spandine([CP6_2, CP6_2, CP9_3, VN.c2, CP9_4]);
    expect(yesIfAsked(g)).toBe(true);
    const nonCp = g.find('p1', 'trash', VN.c2);
    expect(choices(g)).not.toContain(nonCp);
    expect(choices(g).length).toBeGreaterThan(0);
    expect(
      choices(g).every((i) =>
        ([CP6_2, CP9_3, CP9_4] as string[]).includes(g.card(i).card as string),
      ),
    ).toBe(true);
  });

  it('"CP6" counts as a type including "CP" (Jerry can pay the cost and be played)', () => {
    const g = spandine([CP9_3, CP9_4, CP9_5, CP6_2]);
    payCost(g, [CP9_3, CP9_4, CP9_5]);
    expect(offeredCards(g)).toEqual([CP6_2]);
  });

  it('"up to 1": playing nothing still keeps the cost paid', () => {
    const g = spandine([CP6_2, CP6_2, CP9_3, CP9_4]);
    payCost(g, [CP6_2, CP6_2, CP9_3]);
    chooseNone(g);
    expect(chars(g)).toEqual([SP]);
    expect(trash(g)).toEqual([CP9_4]);
  });

  it('declining the "you may" places nothing and plays nothing', () => {
    const g = spandine([CP6_2, CP6_2, CP9_3, CP9_4]);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(trash(g)).toHaveLength(4);
    expect(chars(g)).toEqual([SP]);
  });

  it('plays from the trash only, not a CP Character in the hand', () => {
    const g = spandine([CP6_2, CP6_2, CP9_3], { hand: [SP, CP9_4] });
    payCost(g, [CP6_2, CP6_2, CP9_3]);
    expect(offeredCards(g)).toEqual([]);
    expect(hand(g)).toEqual([CP9_4]);
  });
});
