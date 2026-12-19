/**
 * EB01-060 Did Someone Say...Kami? (Event, Yellow, cost 4, {Sky Island}).
 * "[Main] Play up to 1 [Enel] with a cost of 7 or less from your hand or trash. Then, trash cards
 *  from the top of your Life cards until you have 1 Life card.
 *  [Trigger] Draw 2 cards and trash 1 card from your hand."
 * Q&A: with 1 Life card or less the [Main] does not change the number of Life cards.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  chars,
  choose,
  chooseNone,
  deckCount,
  fill,
  game,
  gameTheirs,
  hand,
  kind,
  LD,
  life,
  offeredCards,
  passBlock,
  play,
  trash,
  VN,
} from './helpers-eb01-ind-g2.ts';

const K = 'EB01-060';
/** OP15-060 Enel: Purple, cost 6, 8000, {Sky Island}; text only protects it from removal at low DON!!. */
const ENEL6 = 'OP15-060';
/** OP05-100 Enel: Yellow, cost 7, 7000, {Sky Island}; [Rush] with a replacement effect. */
const ENEL7 = 'OP05-100';
/** EB02-052 Enel: Yellow, cost 10, 11000. */
const ENEL10 = 'EB02-052';

function main(p1: Record<string, unknown> = {}) {
  const g = game(LD.yamato, { hand: [K, ENEL6], life: fill(VN.mohji, 4), ...p1 });
  play(g, g.find('p1', 'hand', K));
  return g;
}

function triggered(deck: string[]) {
  const g = gameTheirs(LD.yamato, { life: [K, VN.mohji, VN.mohji], deck }, {});
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('EB01-060 Did Someone Say...Kami?', () => {
  it('[Main]: plays an [Enel] with cost 6 from the hand without paying its cost', () => {
    const g = main();
    choose(g, [g.find('p1', 'hand', ENEL6)]);
    expect(chars(g)).toEqual([ENEL6]);
  });

  it('plays an [Enel] from the trash too', () => {
    const g = main({ hand: [K], trash: [ENEL7] });
    choose(g, [g.find('p1', 'trash', ENEL7)]);
    expect(chars(g)).toEqual([ENEL7]);
    expect(trash(g)).toContain(K);
    expect(trash(g)).not.toContain(ENEL7);
  });

  it('cost 7 is the boundary (offered), cost 10 is not', () => {
    const g = main({ hand: [K, ENEL7, ENEL10, VN.c5] });
    expect(offeredCards(g)).toEqual([ENEL7]);
  });

  it('only cards named [Enel] are offered (not other Sky Island Characters)', () => {
    const g = main({ hand: [K, ENEL6, VN.sky3] });
    expect(offeredCards(g)).toEqual([ENEL6]);
  });

  it('offers [Enel] cards from both the hand and the trash', () => {
    const g = main({ hand: [K, ENEL6], trash: [ENEL7] });
    expect(offeredCards(g)).toEqual([ENEL6, ENEL7].sort());
  });

  it('then trashes Life cards from the top until 1 remains (4 → 1, the bottom card stays)', () => {
    const g = main({ life: [VN.c1, VN.c2, VN.c3, VN.c4] });
    choose(g, [g.find('p1', 'hand', ENEL6)]);
    expect(life(g)).toEqual([VN.c4]);
    expect(trash(g)).toEqual(expect.arrayContaining([VN.c1, VN.c2, VN.c3, K]));
  });

  it('Q&A: with 1 Life card the number of Life cards does not change', () => {
    const g = main({ life: [VN.c1] });
    choose(g, [g.find('p1', 'hand', ENEL6)]);
    expect(life(g)).toEqual([VN.c1]);
  });

  it('Q&A: with 0 Life cards the number of Life cards does not change', () => {
    const g = main({ life: [] });
    choose(g, [g.find('p1', 'hand', ENEL6)]);
    expect(life(g)).toEqual([]);
  });

  it('"up to 1": playing no [Enel] still trashes the Life down to 1 ("Then")', () => {
    const g = main();
    chooseNone(g);
    expect(chars(g)).toEqual([]);
    expect(life(g)).toHaveLength(1);
    expect(hand(g)).toEqual([ENEL6]);
  });

  it('[Trigger]: draws 2 cards and trashes 1 card from the hand', () => {
    const g = triggered([VN.c1, VN.c2, VN.c3]);
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([VN.c1, VN.c2].sort());
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    expect(hand(g)).toEqual([VN.c2]);
    expect(deckCount(g)).toBe(1);
    expect(trash(g)).toContain(VN.c1);
  });

  it('[Trigger] not activated: the card goes to the hand, nothing is drawn', () => {
    const g = triggered([VN.c1, VN.c2, VN.c3]);
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([K]);
    expect(deckCount(g)).toBe(3);
  });
});
