/**
 * ST13-005 Emporio.Ivankov (Character, Yellow, cost 3, 4000, Counter +1000).
 * "[Blocker]
 * [On Play] You may trash 1 card from the top or bottom of your Life cards: Reveal up to 1
 * Character card with a cost of 5 from your hand and add it to the top of your Life cards
 * face-down."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, atMain, kind, passBlock, playFromHand, pos } from './helpers-st37-38.ts';
import { accept, decline, optionChoices } from './kit.ts';
import {
  ACE5,
  GORDON,
  HAJ,
  KING,
  LUFFY5,
  MARCO,
  MOHJI,
  SAI,
  THATCH,
  chooseOption,
  handIds,
  lifeOf,
  offeredIds,
  pickCardId,
  trashIds,
  up,
} from './helpers-st10-14-ind-g4.ts';

const IV = 'ST13-005';
type Life = (string | { card: string; faceUp: boolean })[];

function play(life: Life, hand: string[] = [KING, HAJ]) {
  const g = pos({ hand: [IV, ...hand], life });
  playFromHand(g, IV);
  return g;
}

/** Say yes to the optional cost and pick top or bottom (the question may be skipped if forced). */
function pay(g: ReturnType<typeof play>, where: 'top' | 'bottom') {
  expect(kind(g)).toBe('optional');
  accept(g);
  const opts = optionChoices(g); // empty when there is a single Life card (nothing to choose)
  if (opts.length) chooseOption(g, opts.includes(where) ? where : opts[0]!);
}

function done(g: ReturnType<typeof play>) {
  if (kind(g) === 'choose' && g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
}

describe('ST13-005 Emporio.Ivankov', () => {
  it('[Blocker]: it can block an attack on my Leader, and the attack does not damage me', () => {
    const g = pos({ characters: [IV], life: [MOHJI, MOHJI, MOHJI] }, {}, 'p2');
    const iv = g.find('p1', 'characters', IV);
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(g.legal().some((a) => a.type === 'block' && a.blocker === iv)).toBe(true);
    act(g, { type: 'block', blocker: iv });
    for (let i = 0; i < 4 && kind(g) === 'counter'; i++) act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
    void passBlock;
  });

  it('trashing the top Life card: it goes to the trash, then a cost-5 Character from hand goes on top of Life', () => {
    const g = play([SAI, MARCO, HAJ]);
    pay(g, 'top');
    pickCardId(g, KING);
    done(g);
    expect(trashIds(g)).toEqual([SAI]);
    expect(lifeOf(g)).toEqual([
      [KING, false],
      [MARCO, false],
      [HAJ, false],
    ]);
    expect(handIds(g)).toEqual([HAJ]);
  });

  it('trashing the bottom Life card instead: the bottom one is trashed, the new card is still added on top', () => {
    const g = play([SAI, MARCO, THATCH]);
    pay(g, 'bottom');
    pickCardId(g, KING);
    done(g);
    expect(trashIds(g)).toEqual([THATCH]);
    expect(lifeOf(g)).toEqual([
      [KING, false],
      [SAI, false],
      [MARCO, false],
    ]);
  });

  it('only a Character with a cost of exactly 5 is offered', () => {
    const g = play([SAI, MARCO], [KING, HAJ, THATCH, ACE5, 'OP06-116']);
    pay(g, 'top');
    expect(offeredIds(g)).toEqual([ACE5, KING].sort());
  });

  it('the Character is added face-down', () => {
    const g = play([SAI, MARCO]);
    pay(g, 'top');
    pickCardId(g, KING);
    done(g);
    expect(lifeOf(g)[0]).toEqual([KING, false]);
  });

  it('"up to 1": nothing may be added; the Life card stays trashed (the cost was paid)', () => {
    const g = play([SAI, MARCO]);
    pay(g, 'top');
    done(g);
    expect(trashIds(g)).toEqual([SAI]);
    expect(lifeOf(g)).toEqual([[MARCO, false]]);
    expect(handIds(g)).toEqual([KING, HAJ]);
  });

  it('only 1 Character is added even when the hand holds several cost-5 Characters', () => {
    const g = play([SAI, MARCO, HAJ], [KING, ACE5, LUFFY5]);
    pay(g, 'top');
    pickCardId(g, ACE5);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    done(g);
    expect(g.zone('p1', 'life')).toHaveLength(3); // 3 - 1 + 1
    expect(handIds(g)).toHaveLength(2);
  });

  it('"You may": declining the cost trashes nothing and adds nothing', () => {
    const g = play([SAI, MARCO]);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(trashIds(g)).toEqual([]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([SAI, MARCO]);
    expect(handIds(g)).toEqual([KING, HAJ]);
    expect(atMain(g)).toBe(true);
  });

  it('a face-up Life card can be the one trashed as the cost', () => {
    const g = play([up(SAI), MARCO]);
    pay(g, 'top');
    pickCardId(g, KING);
    done(g);
    expect(trashIds(g)).toEqual([SAI]);
    expect(lifeOf(g)).toEqual([
      [KING, false],
      [MARCO, false],
    ]);
  });

  it('with no cost-5 Character in hand the cost may still be paid, but nothing is added', () => {
    const g = play([SAI, MARCO], [HAJ, THATCH]);
    if (kind(g) === 'optional') {
      accept(g);
      if (kind(g) === 'choose' && offeredIds(g).length === 0) done(g);
      else if (kind(g) === 'choose') chooseOption(g, 'top');
      done(g);
    }
    expect(lifeOf(g).every(([, f]) => f === false)).toBe(true);
    expect(handIds(g).sort()).toEqual([HAJ, THATCH].sort());
    expect(lifeOf(g).length).toBeLessThanOrEqual(2);
  });

  it('with no Life cards the cost cannot be paid: no Character is added', () => {
    const g = play([]);
    if (kind(g) === 'optional' && g.legal().some((a) => a.type === 'optional' && a.accept)) {
      accept(g);
    } else if (kind(g) === 'optional') decline(g);
    done(g);
    expect(lifeOf(g)).toEqual([]);
    expect(handIds(g)).toEqual([KING, HAJ]);
  });

  it('with a single Life card, top and bottom are the same card: it is trashed and the Character replaces it', () => {
    const g = play([SAI]);
    pay(g, 'top');
    pickCardId(g, KING);
    done(g);
    expect(trashIds(g)).toEqual([SAI]);
    expect(lifeOf(g)).toEqual([[KING, false]]);
    void GORDON;
  });
});
