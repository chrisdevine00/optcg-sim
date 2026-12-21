/**
 * OP13-084 St. Shepherd Ju Peter (Black Character, cost 7, 5000, Counter +2000, {Celestial Dragons}/{Five Elders}).
 * "If you have 7 or more cards in your trash, this Character cannot be removed from the field by
 *  your opponent's effects.
 *  [Your Turn] If you have 10 or more cards in your trash, set the base power of all of your
 *  {Five Elders} type Characters to 7000."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  act,
  at,
  atMain,
  chars,
  endBattle,
  endTurn,
  LD,
  pos,
  times,
  trash,
  VN,
} from './helpers-held-ind-gA.ts';

const JP = 'OP13-084';
/** OP13-082 Five Elders: Black, cost 10, 12000 base, {Celestial Dragons}/{Five Elders}; its text is an [Activate: Main]. */
const FIVE = 'OP13-082';
/** OP13-083 St. Jaygarcia Saturn: Black, cost 4, 5000, {Five Elders}. */
const SATURN = 'OP13-083';
/** OP13-085 Saint Jalmac: Black, cost 2, 4000, {Celestial Dragons} only (not {Five Elders}). */
const JALMAC = 'OP13-085';
const LIGHTNING = 'OP09-077';

const junk = (n: number) => times(n, VN.c1);
const p2 = { leader: LD.kaido, hand: [LIGHTNING] };
const pw = (g: ReturnType<typeof pos>, who: 'p1' | 'p2', card: string) =>
  g.power(at(g, who, 'characters', card));

describe('OP13-084 St. Shepherd Ju Peter: cannot be removed', () => {
  it('7 cards in trash: an opponent K.O. effect cannot remove it', () => {
    const g = pos({ characters: [JP, VN.c3], trash: junk(7) }, p2, 'p2');
    lightning(g, at(g, 'p1', 'characters', JP));
    expect(chars(g, 'p1')).toContain(JP);
  });

  it('6 cards in trash: it can be K.O.ed by the same effect', () => {
    const g = pos({ characters: [JP, VN.c3], trash: junk(6) }, p2, 'p2');
    lightning(g, at(g, 'p1', 'characters', JP));
    expect(chars(g, 'p1')).toEqual([VN.c3]);
    expect(trash(g)).toContain(JP);
  });

  it('well over 7 (12 cards): still protected', () => {
    const g = pos({ characters: [JP], trash: junk(12) }, p2, 'p2');
    lightning(g, at(g, 'p1', 'characters', JP));
    expect(chars(g, 'p1')).toEqual([JP]);
  });

  it("the protection is only against the opponent's effects: a battle K.O. still removes it", () => {
    const g = pos(
      { characters: [{ card: JP, rested: true }], trash: junk(7) },
      { characters: [VN.c8] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c8),
      target: at(g, 'p1', 'characters', JP),
    });
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g)).toContain(JP);
  });
});

describe('OP13-084 St. Shepherd Ju Peter: [Your Turn] base power 7000', () => {
  it('Q&A: with 10+ trash cards, Five Elders (12000 base) becomes 7000 base', () => {
    const g = pos({ characters: [JP, FIVE], trash: junk(10) });
    expect(pw(g, 'p1', FIVE)).toBe(7000);
  });

  it('it also sets Ju Peter itself (a {Five Elders}, 5000) to 7000', () => {
    const g = pos({ characters: [JP], trash: junk(10) });
    expect(pw(g, 'p1', JP)).toBe(7000);
  });

  it('9 cards in trash: base power is not changed (12000 stays 12000, 5000 stays 5000)', () => {
    const g = pos({ characters: [JP, FIVE], trash: junk(9) });
    expect(pw(g, 'p1', FIVE)).toBe(12000);
    expect(pw(g, 'p1', JP)).toBe(5000);
  });

  it('only {Five Elders}: a {Celestial Dragons} Character without that type stays at 4000', () => {
    const g = pos({ characters: [JP, SATURN, JALMAC], trash: junk(10) });
    expect(pw(g, 'p1', SATURN)).toBe(7000);
    expect(pw(g, 'p1', JALMAC)).toBe(4000);
  });

  it("it does not touch the opponent's {Five Elders} Characters", () => {
    const g = pos({ characters: [JP], trash: junk(10) }, { characters: [FIVE] });
    expect(pw(g, 'p2', FIVE)).toBe(12000);
  });

  it("[Your Turn] only: on the opponent's turn the base power is the printed one", () => {
    const g = pos({ characters: [JP, FIVE], trash: junk(10) });
    expect(pw(g, 'p1', FIVE)).toBe(7000);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(pw(g, 'p1', FIVE)).toBe(12000);
    expect(pw(g, 'p1', JP)).toBe(5000);
  });

  it('DON!! given still adds on top of the base power (7000 + 1000)', () => {
    const g = pos({
      characters: [JP, { card: SATURN, don: 1 }],
      trash: junk(10),
      costArea: { active: 9, rested: 0 },
    });
    expect(pw(g, 'p1', SATURN)).toBe(8000);
  });
});
