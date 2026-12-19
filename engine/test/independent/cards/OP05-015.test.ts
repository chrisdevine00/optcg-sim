/**
 * OP05-015 Belo Betty (Character, Red, cost 1, 2000, Counter +1000, Revolutionary Army).
 *
 * Card text: "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 [Revolutionary Army]
 * type card other than [Belo Betty] and add it to your hand. Then, place the rest at the bottom of
 * your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { accept, choose, chooseNone, choices, kind, offered, VAN } from './kit.ts';
import { mg, orderAll, SC, sorted } from './helpers-op05-ind-g1.ts';

const BETTY = 'OP05-015';

/** Top of deck first: 5 looked-at cards, then 3 more. */
function game(top: string[], rest: string[] = [SC.hack, SC.koala4, VAN.marco]) {
  const g = mg(SC.dragon, {
    hand: [BETTY],
    deck: [...top, ...rest],
    costArea: { active: 1, rested: 0 },
  });
  play(g, g.find('p1', 'hand', BETTY));
  if (offered(g, 'p1')) accept(g);
  return g;
}
const MIXED = [VAN.marco, SC.hack, BETTY, VAN.sai, SC.koala4];

describe('OP05-015 Belo Betty: [On Play] look at 5, add up to 1 RA card other than [Belo Betty], rest to the bottom', () => {
  it('only Revolutionary Army cards other than Belo Betty are offered', () => {
    const g = game(MIXED);
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([SC.hack, SC.koala4].sort());
  });

  it('adding Hack puts it in my hand', () => {
    const g = game(MIXED);
    choose(g, [g.zone('p1', 'deck').find((c) => c.card === SC.hack)!.instance]);
    orderAll(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([SC.hack]);
  });

  it('the other 4 looked-at cards go to the bottom of the deck; the 6th card stays on top', () => {
    const g = game(MIXED, [VAN.thatch, SC.hack, VAN.marco]);
    const hack = g.zone('p1', 'deck').find((c) => c.card === SC.hack)!.instance;
    choose(g, [hack]);
    orderAll(g);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(7);
    expect(deck[0]).toBe(VAN.thatch);
    expect(deck.slice(-4).sort()).toEqual([VAN.marco, BETTY, VAN.sai, SC.koala4].sort());
  });

  it('"up to 1": choosing none adds nothing and all 5 go to the bottom', () => {
    const g = game(MIXED, [VAN.thatch, SC.hack, VAN.marco]);
    chooseNone(g);
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck.slice(0, 3)).toEqual([VAN.thatch, SC.hack, VAN.marco]);
    expect(deck.slice(-5).sort()).toEqual([...MIXED].sort());
  });

  it('only the top 5 are looked at: an RA card in 6th place is not offered', () => {
    const g = game(
      [VAN.marco, VAN.sai, VAN.thatch, VAN.kingdew, VAN.hajrudin],
      [SC.hack, SC.koala4],
    );
    expect(kind(g)).toBe('choose');
    expect(choices(g)).toEqual([]);
  });

  it('adds only 1 card even if several RA cards were looked at', () => {
    const g = game([SC.hack, SC.koala4, SC.hack, VAN.marco, VAN.sai]);
    choose(g, [g.zone('p1', 'deck')[0]!.instance]);
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('a second [Belo Betty] among the 5 cannot be taken', () => {
    const g = game([BETTY, BETTY, VAN.marco, VAN.sai, VAN.thatch]);
    expect(choices(g)).toEqual([]);
  });

  it('with a deck of fewer than 5 cards it looks at what is there', () => {
    const g = mg(SC.dragon, {
      hand: [BETTY],
      deck: [SC.hack, VAN.marco],
      costArea: { active: 1, rested: 0 },
    });
    play(g, g.find('p1', 'hand', BETTY));
    if (offered(g, 'p1')) accept(g);
    choose(g, [g.zone('p1', 'deck')[0]!.instance]);
    orderAll(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([SC.hack]);
  });

  it('Belo Betty herself is played to the field and costs 1 DON!!', () => {
    const g = game(MIXED);
    chooseNone(g);
    orderAll(g);
    expect(sorted(g, 'p1', 'characters')).toEqual([BETTY]);
  });
});
