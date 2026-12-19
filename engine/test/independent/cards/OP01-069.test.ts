/**
 * OP01-069 Caesar Clown (Blue Character, cost 4, 5000, Counter +1000, {Punk Hazard}/{Scientist}).
 * Card text: "[On K.O.] Play up to 1 [Smiley] from your deck, then shuffle your deck."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  attack,
  chars,
  choose,
  chooseNone,
  deck,
  endBattle,
  kind,
  offered,
  playFromHand,
  pos,
  S3,
  trash,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-069';
const SM = S3.smiley;
const shuffles = (g: ReturnType<typeof pos>) => g.eventsOfType('Shuffled').length;

/** p2's 6000 power Hajrudin attacks the rested Caesar and K.O.s it (p1 owes the [On K.O.]). */
function caesarDies(p1deck: string[]) {
  const g = pos(
    { characters: [{ card: U, rested: true }], deck: p1deck },
    { characters: [VN.c4] },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', VN.c4), at(g, 'p1', 'characters', U));
  endBattle(g);
  return g;
}

describe('OP01-069 Caesar Clown', () => {
  it('K.O.’d in battle: plays [Smiley] from the deck onto the field', () => {
    const g = caesarDies([VN.c1, SM, VN.c2]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [at(g, 'p1', 'deck', SM)]);
    expect(chars(g)).toEqual([SM]);
    expect(trash(g)).toEqual([U]);
    expect(deck(g).sort()).toEqual([VN.c1, VN.c2].sort());
  });

  it('only [Smiley] cards of the deck are offered', () => {
    const g = caesarDies([VN.c1, SM, VN.c2, VN.c3]);
    expect(offered(g)).toEqual([SM]);
  });

  it('then shuffles the deck', () => {
    const g = caesarDies([VN.c1, SM, VN.c2]);
    expect(shuffles(g)).toBe(0);
    choose(g, [at(g, 'p1', 'deck', SM)]);
    expect(shuffles(g)).toBe(1);
  });

  it('"up to 1": may play nothing, and the deck is still shuffled', () => {
    const g = caesarDies([VN.c1, SM, VN.c2]);
    chooseNone(g);
    expect(chars(g)).toEqual([]);
    expect(deck(g)).toHaveLength(3);
    expect(shuffles(g)).toBe(1);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('"up to 1": with two [Smiley] in the deck only one is played', () => {
    const g = caesarDies([SM, VN.c1, SM]);
    choose(g, [at(g, 'p1', 'deck', SM)]);
    expect(chars(g)).toEqual([SM]);
    expect(deck(g).filter((c) => c === SM)).toHaveLength(1);
  });

  it('with no [Smiley] in the deck nothing is played and the deck is still shuffled', () => {
    const g = caesarDies([VN.c1, VN.c2, VN.c3]);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    expect(chars(g)).toEqual([]);
    expect(deck(g)).toHaveLength(3);
    expect(shuffles(g)).toBe(1);
  });

  it('works when Caesar is K.O.’d by an opponent’s effect (X.Drake on a rested Caesar)', () => {
    const g = pos(
      { characters: [{ card: U, rested: true }], deck: [VN.c1, SM, VN.c2] },
      { hand: ['OP01-054'] },
      'p2',
    );
    playFromHand(g, 'OP01-054');
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [at(g, 'p1', 'deck', SM)]);
    expect(chars(g)).toEqual([SM]);
  });

  it('not K.O.’d (placed at the bottom of the deck by Mihawk): [On K.O.] does not activate', () => {
    const g = pos({ characters: [U], deck: [VN.c1, SM, VN.c2] }, { hand: ['OP01-070'] }, 'p2');
    playFromHand(g, 'OP01-070');
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(chars(g)).toEqual([]);
    expect(deck(g).at(-1)).toBe(U);
    expect(shuffles(g)).toBe(0);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('the Character that survives its battle does not trigger [On K.O.]', () => {
    const g = pos(
      { characters: [{ card: U, rested: true }], deck: [SM, VN.c1] },
      { characters: [VN.c2] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c2), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(chars(g)).toEqual([U]);
    expect(shuffles(g)).toBe(0);
  });
});
