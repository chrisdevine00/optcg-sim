/**
 * EB01-047 Laboon (Character, Black, cost 2, 4000, {Animal}, Strike).
 * "[Once Per Turn] When a Character is K.O.'d, draw 1 card and trash 1 card from your hand."
 * Q&A Q18: if only this 1 Character is K.O.'d, the effect can still be activated.
 *
 * Scenery: Marco OP01-023 (5000), Sai OP01-012 (4000), Sunny-Kun P-015 (3000), Hajrudin OP01-018 (6000).
 * Laboon is p1's. Characters placed without `playedThisTurn` may attack.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  CH,
  chars,
  choose,
  chooseNone,
  decision,
  deckCount,
  finishBattle,
  game,
  gameTheirs,
  hand,
  kind,
  LD,
  offeredCards,
  play,
  trash,
  VN,
} from './helpers-eb01-ind-g3.ts';

const ME = 'EB01-047';
const rested = (card: string) => ({ card, rested: true });
const DECK = [VN.c1, VN.c2, VN.c3, VN.c4, VN.c5];

/** p1 Marco (5000) attacks p2's rested Sai (4000) and K.O.s it; Laboon is on p1's side. */
function oppCharDies(handCards: string[] = [VN.c6]) {
  const g = game(
    LD.luffy,
    { characters: [ME, CH.red3], hand: handCards, deck: DECK },
    { characters: [rested(CH.red2)] },
  );
  attack(g, g.find('p1', 'characters', CH.red3), g.find('p2', 'characters', CH.red2));
  finishBattle(g);
  return g;
}

describe('EB01-047 Laboon', () => {
  it("an OPPONENT's Character K.O.d in battle: I draw 1 and then trash 1 from my hand", () => {
    const g = oppCharDies();
    expect(kind(g)).toBe('choose');
    // After the draw my hand is the Thatch and the top card of the deck.
    expect(offeredCards(g)).toEqual([VN.c1, VN.c6].sort());
    choose(g, [g.find('p1', 'hand', VN.c6)]);
    expect(hand(g)).toEqual([VN.c1]);
    expect(trash(g)).toContain(VN.c6);
    expect(deckCount(g)).toBe(DECK.length - 1);
  });

  it('the card to trash is my choice, and it may be the card just drawn', () => {
    const g = oppCharDies();
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    expect(hand(g)).toEqual([VN.c6]);
    expect(trash(g)).toContain(VN.c1);
  });

  it('the K.O.d opponent Character itself goes to the trash (the K.O. still happens)', () => {
    const g = oppCharDies();
    choose(g, [g.find('p1', 'hand', VN.c6)]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([CH.red2]);
  });

  it('empty hand: draw 1, then the drawn card is the only one that can be trashed', () => {
    const g = oppCharDies([]);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', VN.c1)]);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toContain(VN.c1);
    expect(deckCount(g)).toBe(DECK.length - 1);
  });

  it('trashing is mandatory: the choice cannot be skipped', () => {
    const g = oppCharDies();
    expect(kind(g)).toBe('choose');
    const d = decision(g)!;
    expect(d.min ?? 1).toBeGreaterThanOrEqual(1);
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
  });

  it('Q18: when Laboon is the only Character K.O.d (rested, attacked by the opponent), it still activates', () => {
    const g = gameTheirs(
      LD.luffy,
      { characters: [rested(ME)], hand: [VN.c6], deck: DECK },
      { characters: [CH.red3] },
    );
    attack(g, g.find('p2', 'characters', CH.red3), g.find('p1', 'characters', ME));
    finishBattle(g);
    expect(chars(g)).toEqual([]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', VN.c6)]);
    expect(hand(g)).toEqual([VN.c1]);
    expect(trash(g)).toEqual(expect.arrayContaining([ME, VN.c6]));
  });

  it('my own other Character K.O.d also triggers it', () => {
    const g = gameTheirs(
      LD.luffy,
      { characters: [ME, rested(CH.red1)], hand: [VN.c6], deck: DECK },
      { characters: [CH.red3] },
    );
    attack(g, g.find('p2', 'characters', CH.red3), g.find('p1', 'characters', CH.red1));
    finishBattle(g);
    expect(chars(g)).toEqual([ME]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', VN.c6)]);
    expect(hand(g)).toEqual([VN.c1]);
  });

  it('[Once Per Turn]: a second K.O. in the same turn does not draw again', () => {
    const g = game(
      LD.luffy,
      { characters: [ME, CH.red3, CH.red4], hand: [VN.c6], deck: DECK },
      { characters: [rested(CH.red2), rested(CH.red1)] },
    );
    attack(g, g.find('p1', 'characters', CH.red3), g.find('p2', 'characters', CH.red2));
    finishBattle(g);
    choose(g, [g.find('p1', 'hand', VN.c6)]);
    const handAfterFirst = hand(g);
    attack(g, g.find('p1', 'characters', CH.red4), g.find('p2', 'characters', CH.red1));
    finishBattle(g);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([]);
    expect(hand(g)).toEqual(handAfterFirst);
    expect(deckCount(g)).toBe(DECK.length - 1);
  });

  it('a Character leaving the field without being K.O.d (returned to hand) does not trigger it', () => {
    const g = game(
      'ST02-001',
      { characters: [ME, CH.red3], hand: ['EB01-020', CH.blue1], deck: DECK },
      {},
    );
    const marco = g.find('p1', 'characters', CH.red3);
    play(g, g.find('p1', 'hand', 'EB01-020'));
    if (kind(g) === 'choose') choose(g, [marco]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(deckCount(g)).toBe(DECK.length);
  });

  it('Laboon is not triggered by a battle where no Character is K.O.d', () => {
    const g = game(
      LD.luffy,
      { characters: [ME, CH.red1], hand: [VN.c6], deck: DECK },
      { characters: [rested(CH.red3)] },
    );
    attack(g, g.find('p1', 'characters', CH.red1), g.find('p2', 'characters', CH.red3));
    finishBattle(g);
    expect(kind(g)).toBe('main');
    expect(deckCount(g)).toBe(DECK.length);
  });

  it('two Laboons each have their own once per turn: one K.O. draws and trashes twice', () => {
    const g = game(
      LD.luffy,
      { characters: [ME, ME, CH.red3], hand: [VN.c6, VN.c7], deck: DECK },
      { characters: [rested(CH.red2)] },
    );
    attack(g, g.find('p1', 'characters', CH.red3), g.find('p2', 'characters', CH.red2));
    finishBattle(g);
    for (let i = 0; i < 6 && kind(g) !== 'main'; i++) {
      if (kind(g) === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
      else if (kind(g) === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
      else break;
    }
    expect(deckCount(g)).toBe(DECK.length - 2);
    expect(hand(g)).toHaveLength(2);
  });
});
