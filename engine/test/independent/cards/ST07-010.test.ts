/**
 * ST07-010 Charlotte Linlin (Yellow Character, cost 7, 8000, {The Four Emperors}/{Big Mom Pirates}).
 * "[On Play] Your opponent chooses one:
 *  - Trash 1 card from the top of your opponent's Life cards.
 *  - Add 1 card from the top of your deck to the top of your Life cards."
 * Official Q&A: the bullets read from the activating player's side. "Trash" hits the top Life card of the
 * player who did NOT activate; "Add" moves the activating player's own deck top onto their own Life.
 * An opponent with 0 Life may still choose the trash bullet; nothing happens.
 */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  chars,
  decision,
  hand,
  kind,
  option,
  optionList,
  playFromHand,
  pos,
  trash,
  TRIG_PLAY,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST07-010';
const P1_LIFE = ['OP01-023', 'OP02-006', 'OP01-018'];
const P2_LIFE = ['OP01-006', 'OP07-006', 'OP01-077'];
const DECK = [VN.c1, VN.c2, VN.c3, VN.c4, VN.gordon];

const lifeOf = (g: ReturnType<typeof pos>, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.card);

function game(p2Life: string[] = P2_LIFE) {
  const g = pos(
    { hand: [U], life: P1_LIFE, deck: DECK },
    { life: p2Life, deck: [VN.c5, VN.c6, VN.c7] },
  );
  playFromHand(g, U);
  return g;
}

describe('ST07-010 Charlotte Linlin', () => {
  it('[On Play]: the OPPONENT (p2) is asked to choose one of two modes', () => {
    const g = game();
    expect(kind(g)).toBe('choose');
    expect(decision(g)?.player).toBe('p2');
    expect(optionList(g)).toHaveLength(2);
  });

  it('Q&A: the trash bullet trashes the top Life card of the player who did not activate (the chooser)', () => {
    const g = game();
    option(g, '0');
    expect(lifeOf(g, 'p2')).toEqual([P2_LIFE[1], P2_LIFE[2]]);
    expect(trash(g, 'p2')).toEqual([P2_LIFE[0]]);
    expect(lifeOf(g, 'p1')).toEqual(P1_LIFE);
    expect(atMain(g)).toBe(true);
  });

  it("Q&A: the add bullet moves the activating player's deck top onto the top of their own Life", () => {
    const g = game();
    option(g, '1');
    expect(lifeOf(g, 'p1')).toEqual([DECK[0], ...P1_LIFE]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual(DECK.slice(1));
    expect(lifeOf(g, 'p2')).toEqual(P2_LIFE);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the added Life card is the one that was on top of the deck, not a random one', () => {
    const g = game();
    option(g, '1');
    expect(g.zone('p1', 'life')[0]!.card).toBe(VN.c1);
    expect(g.life('p1')).toBe(4);
  });

  it('the trash bullet only trashes ONE card', () => {
    const g = game();
    option(g, '0');
    expect(g.life('p2')).toBe(2);
    expect(trash(g, 'p2')).toHaveLength(1);
  });

  it('Q&A: with 0 Life the opponent may still choose the trash bullet; nothing happens', () => {
    const g = game([]);
    expect(optionList(g)).toHaveLength(2);
    option(g, '0');
    expect(g.life('p2')).toBe(0);
    expect(trash(g, 'p2')).toEqual([]);
    expect(g.life('p1')).toBe(3);
    expect(atMain(g)).toBe(true);
    expect(queries.result(g.state)).toBeNull();
  });

  it('a trashed Life card does not activate its [Trigger]', () => {
    const g = game([TRIG_PLAY, ...P2_LIFE.slice(1)]);
    option(g, '0');
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([TRIG_PLAY]);
  });

  it('with 1 Life, trashing it leaves 0 Life and the game goes on', () => {
    const g = game([P2_LIFE[0]!]);
    option(g, '0');
    expect(g.life('p2')).toBe(0);
    expect(atMain(g)).toBe(true);
  });

  it('Linlin stays on the field with 8000 power and cost 7', () => {
    const g = game();
    option(g, '0');
    const c = g.card(at(g, 'p1', 'characters', U));
    expect(c.power).toBe(8000);
    expect(c.cost).toBe(7);
  });

  it('[On Play] does not fire when the card is merely on the field (no decision at the start)', () => {
    const g = pos({ characters: [U] }, {});
    expect(kind(g)).toBe('main');
  });
});
