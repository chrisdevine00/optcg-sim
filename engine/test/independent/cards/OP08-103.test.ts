/**
 * OP08-103 Charlotte Custard (Yellow Character, cost 2, 3000, Counter +1000, {Big Mom Pirates}).
 * "[Activate: Main] [Once Per Turn] You may add 1 card from the top of your Life cards to your hand:
 *  Up to 1 of your Characters gains +1000 power until the end of your opponent's next turn."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  choices,
  choose,
  count,
  drive,
  hand,
  kind,
  lifeCards,
  mine,
  V,
} from './helpers-op08-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const CUSTARD = 'OP08-103';
const custard = (g: TestGame) => g.find('p1', 'characters', CUSTARD);
const marco = (g: TestGame) => g.find('p1', 'characters', V.c3);

function game(p1: object = {}) {
  return mine({
    characters: [CUSTARD, V.c3],
    life: [V.komachiyo, V.gordon, V.gordon, V.gordon],
    ...p1,
  });
}

describe('OP08-103 Charlotte Custard: [Activate: Main] [Once Per Turn] top Life to hand: +1000 power to a Character', () => {
  it('moves the top Life card to the hand and gives the chosen Character +1000', () => {
    const g = game();
    activate(g, custard(g));
    choose(g, [marco(g)]);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(hand(g)).toEqual([V.komachiyo]);
    expect(g.power(marco(g))).toBe(6000);
  });

  it('Custard itself may be the target', () => {
    const g = game();
    activate(g, custard(g));
    choose(g, [custard(g)]);
    expect(g.power(custard(g))).toBe(4000);
  });

  it('only Characters are offered, not the Leader', () => {
    const g = game();
    activate(g, custard(g));
    expect(kind(g)).toBe('choose');
    expect(choices(g).sort()).toEqual([custard(g), marco(g)].sort());
  });

  it('the boost lasts through the opponent’s next turn', () => {
    const g = game();
    activate(g, custard(g));
    choose(g, [marco(g)]);
    g.act({ type: 'endTurn' });
    expect(g.power(marco(g))).toBe(6000);
  });

  it('and ends after it: back to 5000 on my next turn', () => {
    const g = game();
    activate(g, custard(g));
    choose(g, [marco(g)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p1');
    expect(g.power(marco(g))).toBe(5000);
  });

  it('[Once Per Turn]: not offered again this turn', () => {
    const g = game();
    activate(g, custard(g));
    choose(g, [marco(g)]);
    expect(canActivate(g, custard(g))).toBe(false);
  });

  it('no Life cards: the cost cannot be paid, no boost', () => {
    const g = game({ life: [] });
    if (canActivate(g, custard(g))) drive(g, 'p1', { want: [marco(g)] });
    expect(g.power(marco(g))).toBe(5000);
    expect(hand(g)).toEqual([]);
  });

  it('the card taken is the top one (the others keep their order)', () => {
    const g = game({ life: [V.komachiyo, V.sunny, V.gordon, V.gordon] });
    activate(g, custard(g));
    choose(g, [marco(g)]);
    expect(hand(g)).toEqual([V.komachiyo]);
    expect(lifeCards(g)).toEqual([V.sunny, V.gordon, V.gordon]);
  });
});
