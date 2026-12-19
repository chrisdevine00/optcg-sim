/**
 * ST13-009 Shanks (Character, Yellow, cost 7, 7000, no Counter).
 * "[On Play] You may turn 1 of your face-up Life cards face-down: If your opponent has 7 or more
 * cards in their hand, trash up to 1 card from the top of your opponent's Life cards."
 * Q&A (ST13 Q9): any face-up card in the Life area may be turned face-down, whatever its position.
 */
import { describe, expect, it } from 'vitest';
import { act, atMain, kind, playFromHand, pos } from './helpers-st37-38.ts';
import { accept, choose, decline } from './kit.ts';
import {
  HAJ,
  KING,
  MARCO,
  MOHJI,
  SAI,
  THATCH,
  lifeInst,
  lifeOf,
  offeredIds,
  up,
} from './helpers-st10-14-ind-g4.ts';

const SH = 'ST13-009';
type Life = (string | { card: string; faceUp: boolean })[];

const hand7 = (n: number) => Array.from({ length: n }, () => MOHJI);
const oppLife = (g: ReturnType<typeof play>) => g.zone('p2', 'life').map((c) => c.card);
const oppTrash = (g: ReturnType<typeof play>) => g.zone('p2', 'trash').map((c) => c.card);

function play(life: Life, oppHand: number, oppLifeCards: string[] = [KING, HAJ, THATCH]) {
  const g = pos(
    { hand: [SH], life, costArea: { active: 10, rested: 0 } },
    { hand: hand7(oppHand), life: oppLifeCards },
  );
  playFromHand(g, SH);
  return g;
}

/** Yes to the cost; if several face-up cards are offered, turn `which` down. Then yes to the trash if asked. */
function run(g: ReturnType<typeof play>, which?: string, trash = true) {
  expect(kind(g)).toBe('optional');
  accept(g);
  if (kind(g) === 'choose' && which) choose(g, [lifeInst(g, which)]);
  if (kind(g) === 'optional') act(g, { type: 'optional', accept: trash });
  else if (kind(g) === 'choose' && g.legal().some((a) => a.type === 'done')) {
    if (trash) {
      const p = g.legal().find((a) => a.type === 'pick');
      if (p) g.act(p);
    }
    if (kind(g) === 'choose') act(g, { type: 'done' });
  }
}

describe('ST13-009 Shanks', () => {
  it('opponent has 7 cards in hand: the top card of their Life is trashed', () => {
    const g = play([up(SAI), MARCO], 7);
    run(g);
    expect(oppLife(g)).toEqual([HAJ, THATCH]);
    expect(oppTrash(g)).toEqual([KING]);
  });

  it('opponent has more than 7 cards in hand: also trashed', () => {
    const g = play([up(SAI), MARCO], 9);
    run(g);
    expect(oppLife(g)).toEqual([HAJ, THATCH]);
  });

  it('opponent has 6 cards in hand: the cost is paid, but nothing is trashed', () => {
    const g = play([up(SAI), MARCO], 6);
    run(g);
    expect(oppLife(g)).toEqual([KING, HAJ, THATCH]);
    expect(oppTrash(g)).toEqual([]);
    expect(lifeOf(g)[0]).toEqual([SAI, false]);
  });

  it('the cost turns the face-up Life card face-down (it stays in the Life area, same position)', () => {
    const g = play([MARCO, up(SAI), HAJ], 7);
    run(g);
    expect(lifeOf(g)).toEqual([
      [MARCO, false],
      [SAI, false],
      [HAJ, false],
    ]);
  });

  it('Q9: with several face-up cards, a card that is not the top one can be the one turned face-down', () => {
    const g = play([up(SAI), MOHJI, up(MARCO), HAJ], 7);
    expect(kind(g)).toBe('optional');
    accept(g);
    expect(kind(g)).toBe('choose');
    expect(offeredIds(g)).toEqual([MARCO, SAI].sort());
    choose(g, [lifeInst(g, MARCO)]);
    const byCard = Object.fromEntries(lifeOf(g));
    expect(byCard[MARCO]).toBe(false);
    expect(byCard[SAI]).toBe(true);
  });

  it('Q9: the bottom face-up card can be turned down while the top face-up card stays face-up', () => {
    const g = play([MOHJI, up(SAI), HAJ, up(MARCO)], 6);
    run(g, MARCO);
    expect(lifeOf(g)).toEqual([
      [MOHJI, false],
      [SAI, true],
      [HAJ, false],
      [MARCO, false],
    ]);
  });

  it('only face-up cards can pay the cost: face-down Life cards are not offered', () => {
    const g = play([MOHJI, up(SAI), HAJ, up(MARCO)], 7);
    accept(g);
    expect(offeredIds(g)).not.toContain(MOHJI);
    expect(offeredIds(g)).not.toContain(HAJ);
  });

  it('with no face-up Life card the cost cannot be paid: nothing is trashed', () => {
    const g = play([MOHJI, SAI], 8);
    if (kind(g) === 'optional' && g.legal().some((a) => a.type === 'optional' && a.accept))
      accept(g);
    else if (kind(g) === 'optional') decline(g);
    expect(oppLife(g)).toEqual([KING, HAJ, THATCH]);
    expect(lifeOf(g).every(([, f]) => !f)).toBe(true);
  });

  it('"You may": declining the cost leaves my Life face-up and the opponent Life untouched', () => {
    const g = play([up(SAI), MARCO], 8);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(lifeOf(g)[0]).toEqual([SAI, true]);
    expect(oppLife(g)).toEqual([KING, HAJ, THATCH]);
    expect(atMain(g)).toBe(true);
  });

  it('"up to 1": the trash may be declined after the cost was paid', () => {
    const g = play([up(SAI), MARCO], 8);
    run(g, undefined, false);
    expect(oppLife(g)).toEqual([KING, HAJ, THATCH]);
    expect(lifeOf(g)[0]).toEqual([SAI, false]);
  });

  it('only 1 card is trashed (the top one), not more', () => {
    const g = play([up(SAI), MARCO], 10);
    run(g);
    expect(oppLife(g)).toHaveLength(2);
  });

  it('my own Life count is unchanged by the effect', () => {
    const g = play([up(SAI), MARCO, HAJ], 8);
    run(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('opponent with no Life cards: nothing to trash, no error', () => {
    const g = play([up(SAI), MARCO], 8, []);
    run(g);
    expect(oppLife(g)).toEqual([]);
    expect(atMain(g)).toBe(true);
  });
});
