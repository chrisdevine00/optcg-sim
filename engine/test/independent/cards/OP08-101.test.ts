/**
 * OP08-101 Charlotte Angel (Yellow Character, cost 2, 3000, Counter +1000, {Big Mom Pirates}).
 * "[Activate: Main] [Once Per Turn] You may trash 1 card from the top of your Life cards: If your
 *  Leader has the [Big Mom Pirates] type, add 1 card from the top of your deck to the top of your Life
 *  cards at the end of this turn."
 * Leaders: OP11-062 Katakuri (Big Mom Pirates), ST04-001 Kaido (Animal Kingdom Pirates).
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  canActivate,
  count,
  deck,
  drive,
  hand,
  LD,
  lifeCards,
  mine,
  trash,
  V,
} from './helpers-op08-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ANGEL = 'OP08-101';
const TOP = V.sunny; // the card on top of the deck: P-015, distinct from the Life and filler cards
const angel = (g: TestGame) => g.find('p1', 'characters', ANGEL);

function game(leader: string = LD.bmp, p1: object = {}) {
  return mine(
    {
      characters: [ANGEL],
      life: [V.komachiyo, V.gordon, V.gordon, V.gordon],
      deck: [TOP, ...Array(14).fill(V.gordon)],
      ...p1,
    },
    {},
    leader,
  );
}

function use(g: TestGame) {
  activate(g, angel(g));
  drive(g, 'p1');
}

describe('OP08-101 Charlotte Angel: [Activate: Main] [Once Per Turn] trash top Life: Big Mom Pirates Leader gets a Life back at end of turn', () => {
  it('pays by trashing the top Life card (it goes to the trash, not the hand)', () => {
    const g = game();
    use(g);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(trash(g)).toEqual([V.komachiyo]);
    expect(hand(g)).toEqual([]);
  });

  it('at the end of the turn the top card of the deck is added to the top of Life (Life back to 4)', () => {
    const g = game();
    use(g);
    expect(deck(g)).toHaveLength(15);
    g.act({ type: 'endTurn' });
    expect(count(g, 'p1', 'life')).toBe(4);
    expect(lifeCards(g)[0]).toBe(TOP);
    expect(deck(g)).toHaveLength(14);
  });

  it('the Life card is not added right away, only at the end of the turn', () => {
    const g = game();
    use(g);
    expect(deck(g)).toHaveLength(15);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('Leader without the Big Mom Pirates type: the cost is paid but nothing is added at the end of the turn', () => {
    const g = game(LD.akp);
    use(g);
    expect(count(g, 'p1', 'life')).toBe(3);
    g.act({ type: 'endTurn' });
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(deck(g)).toHaveLength(15);
  });

  it('[Once Per Turn]: cannot be activated a second time this turn', () => {
    const g = game();
    use(g);
    expect(canActivate(g, angel(g))).toBe(false);
    expect(abilities(g, angel(g))).toEqual([]);
  });

  it('no Life cards: the cost cannot be paid, so nothing is added at the end of the turn either', () => {
    const g = game(LD.bmp, { life: [] });
    if (canActivate(g, angel(g))) use(g);
    g.act({ type: 'endTurn' });
    expect(count(g, 'p1', 'life')).toBe(0);
    expect(deck(g)).toHaveLength(15);
  });

  it('the new Life card goes on top: it is the next one the opponent’s Leader takes', () => {
    const g = game();
    use(g);
    g.act({ type: 'endTurn' });
    expect(lifeCards(g)).toEqual([TOP, V.gordon, V.gordon, V.gordon]);
  });

  it('CR 3-7-4 only limits attacks: a Charlotte Angel played this turn may activate', () => {
    const g = game(LD.bmp, { characters: [{ card: ANGEL, playedThisTurn: true }] });
    expect(canActivate(g, angel(g))).toBe(true);
  });
});
