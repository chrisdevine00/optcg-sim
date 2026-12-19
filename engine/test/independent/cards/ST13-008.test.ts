/**
 * ST13-008 Sabo (Character, Yellow, cost 5, 6000, Counter +1000).
 * "[On Play] You may trash 1 card from the top or bottom of your Life cards: K.O. up to 1 of your
 * opponent's Characters with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import { act, atMain, kind, playFromHand, pos } from './helpers-st37-38.ts';
import { accept, decline, optionChoices } from './kit.ts';
import {
  ACE5,
  HAJ,
  KING,
  MARCO,
  MOHJI,
  SAI,
  THATCH,
  chooseOption,
  lifeOf,
  offeredIds,
  pickCardId,
  trashIds,
  up,
} from './helpers-st10-14-ind-g4.ts';

const SABO = 'ST13-008';
type Life = (string | { card: string; faceUp: boolean })[];

function play(life: Life, theirs: string[], mine: string[] = []) {
  const g = pos({ hand: [SABO], life, characters: mine }, { characters: theirs });
  playFromHand(g, SABO);
  return g;
}

function pay(g: ReturnType<typeof play>, where: 'top' | 'bottom') {
  expect(kind(g)).toBe('optional');
  accept(g);
  const opts = optionChoices(g); // empty when there is a single Life card
  if (opts.length) chooseOption(g, where);
}

const theirChars = (g: ReturnType<typeof play>) =>
  g
    .zone('p2', 'characters')
    .map((c) => c.card)
    .sort();
const theirTrash = (g: ReturnType<typeof play>) =>
  g
    .zone('p2', 'trash')
    .map((c) => c.card)
    .sort();

describe('ST13-008 Sabo', () => {
  it('pay with the top Life card: it is trashed and an opponent cost-5 Character is K.O.d', () => {
    const g = play([SAI, MARCO, HAJ], [KING]);
    pay(g, 'top');
    pickCardId(g, KING);
    expect(trashIds(g)).toEqual([SAI]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([MARCO, HAJ]);
    expect(theirChars(g)).toEqual([]);
    expect(theirTrash(g)).toEqual([KING]);
  });

  it('pay with the bottom Life card instead: the bottom card is trashed', () => {
    const g = play([SAI, MARCO, HAJ], [KING]);
    pay(g, 'bottom');
    pickCardId(g, KING);
    expect(trashIds(g)).toEqual([HAJ]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([SAI, MARCO]);
    expect(theirChars(g)).toEqual([]);
  });

  it('a Character with a cost of 5 or less can be targeted (cost 1, 4 and 5); cost 6 cannot', () => {
    const g = play([SAI, MARCO], [MOHJI, HAJ, KING, THATCH]);
    pay(g, 'top');
    expect(offeredIds(g)).toEqual([HAJ, KING, MOHJI].sort());
  });

  it('only the opponent Characters are targets, not my own', () => {
    const g = play([SAI, MARCO], [HAJ], [ACE5]);
    pay(g, 'top');
    expect(offeredIds(g)).toEqual([HAJ]);
  });

  it('"up to 1": no target may be chosen, but the Life card stays trashed (cost paid)', () => {
    const g = play([SAI, MARCO], [KING]);
    pay(g, 'top');
    act(g, { type: 'done' });
    expect(theirChars(g)).toEqual([KING]);
    expect(trashIds(g)).toEqual([SAI]);
    expect(lifeOf(g)).toHaveLength(1);
  });

  it('only 1 Character is K.O.d even if several qualify', () => {
    const g = play([SAI, MARCO], [KING, HAJ, ACE5]);
    pay(g, 'top');
    pickCardId(g, KING);
    expect(theirChars(g)).toHaveLength(2);
    expect(atMain(g)).toBe(true);
  });

  it('"You may": declining the cost trashes no Life and K.O.s nothing', () => {
    const g = play([SAI, MARCO], [KING]);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(lifeOf(g)).toHaveLength(2);
    expect(theirChars(g)).toEqual([KING]);
    expect(atMain(g)).toBe(true);
  });

  it('a face-up Life card can be trashed as the cost', () => {
    const g = play([up(SAI), MARCO], [KING]);
    pay(g, 'top');
    pickCardId(g, KING);
    expect(trashIds(g)).toEqual([SAI]);
    expect(theirChars(g)).toEqual([]);
  });

  it('with no Life cards the cost cannot be paid: nothing is K.O.d', () => {
    const g = play([], [KING]);
    if (kind(g) === 'optional' && g.legal().some((a) => a.type === 'optional' && a.accept))
      accept(g);
    else if (kind(g) === 'optional') decline(g);
    if (kind(g) === 'choose' && g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
    expect(theirChars(g)).toEqual([KING]);
    expect(lifeOf(g)).toEqual([]);
  });

  it('with only 1 Life card it is the cost, and Life goes to 0', () => {
    const g = play([SAI], [HAJ]);
    pay(g, 'top');
    pickCardId(g, HAJ);
    expect(lifeOf(g)).toEqual([]);
    expect(theirChars(g)).toEqual([]);
  });

  it('with no opponent Characters the cost may still be paid but nothing happens', () => {
    const g = play([SAI, MARCO], []);
    if (kind(g) === 'optional') {
      accept(g);
      if (optionChoices(g).length) chooseOption(g, 'top');
      if (kind(g) === 'choose') act(g, { type: 'done' });
    }
    expect(theirChars(g)).toEqual([]);
    expect(atMain(g)).toBe(true);
  });

  it('the played Sabo stays on the field', () => {
    const g = play([SAI, MARCO], [KING]);
    pay(g, 'top');
    pickCardId(g, KING);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([SABO]);
  });
});
