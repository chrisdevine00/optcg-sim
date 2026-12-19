/**
 * OP08-116 Burn Bazooka (Yellow Event, cost 2, {Sky Island}/{Shandian Warrior}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then,
 *  you may add 1 card from the top or bottom of your Life cards to your hand. If you do, add up to 1
 *  [Shandian Warrior] type card from your hand to the top of your Life cards face-up."
 * Scenery: OP06-105 Genbo (Shandian Warrior Character, vanilla), OP01-023 Marco (not Shandian Warrior).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, takeDamage } from '../helpers.ts';
import {
  chooseIfAsked,
  count,
  drive,
  hand,
  kind,
  lifeCards,
  offeredCards,
  theirs,
  trash,
  useCounter,
  V,
} from './helpers-op08-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const BAZOOKA = 'OP08-116';
const GENBO = 'OP06-105';
const LIFE = [V.komachiyo, V.c1, V.c2, V.sunny]; // top ... bottom, all different ids

function counterStep(p1: object = {}) {
  const g = theirs({ hand: [BAZOOKA, GENBO, V.c3], life: LIFE, ...p1 }, { characters: [V.c6] });
  attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
  passBlock(g);
  expect(kind(g)).toBe('counter');
  return g;
}

function use(g: TestGame) {
  useCounter(g, g.find('p1', 'hand', BAZOOKA), g.leader('p1'));
  chooseIfAsked(g, [g.leader('p1')]);
}

function finish(g: TestGame) {
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  takeDamage(g);
}

describe('OP08-116 Burn Bazooka: [Counter] +4000; may take a top/bottom Life card to hand, then put a Shandian Warrior card on top of Life face-up', () => {
  it('+4000 power during this battle: the Leader (5000 + 4000 = 9000) beats the 8000 attacker, no damage', () => {
    const g = counterStep();
    use(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    drive(g, 'p1', { yes: false });
    finish(g);
    expect(count(g, 'p1', 'life')).toBe(4);
  });

  it('declining the optional Life step: Life and hand unchanged', () => {
    const g = counterStep();
    use(g);
    drive(g, 'p1', { yes: false });
    expect(lifeCards(g)).toEqual(LIFE);
    expect(hand(g).sort()).toEqual([GENBO, V.c3].sort());
  });

  it('take the TOP Life card, then put Genbo (Shandian Warrior) on top of Life face-up', () => {
    const g = counterStep();
    use(g);
    drive(g, 'p1', { option: 'top', want: [g.find('p1', 'hand', GENBO)] });
    expect(count(g, 'p1', 'life')).toBe(4);
    expect(lifeCards(g)).toEqual([GENBO, V.c1, V.c2, V.sunny]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
    expect(hand(g).sort()).toEqual([V.c3, V.komachiyo].sort());
  });

  it('take the BOTTOM Life card, then put Genbo on top: the bottom card is the one that left', () => {
    const g = counterStep();
    use(g);
    drive(g, 'p1', { option: 'bottom', want: [g.find('p1', 'hand', GENBO)] });
    expect(lifeCards(g)).toEqual([GENBO, V.komachiyo, V.c1, V.c2]);
    expect(hand(g)).toContain(V.sunny);
  });

  it('only [Shandian Warrior] type cards are offered from the hand (Marco is not)', () => {
    const g = counterStep();
    use(g);
    drive(g, 'p1', { option: 'top', stopAtTarget: true });
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([GENBO]);
  });

  it('"up to 1": may add nothing to Life, so the Life count has gone down by one', () => {
    const g = counterStep();
    use(g);
    drive(g, 'p1', { option: 'top', want: [] });
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(hand(g)).toHaveLength(3);
  });

  it('no [Shandian Warrior] card in hand: the Life card is still taken, nothing is added', () => {
    const g = counterStep({ hand: [BAZOOKA, V.c3] });
    use(g);
    drive(g, 'p1', { option: 'top' });
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(hand(g).sort()).toEqual([V.c3, V.komachiyo].sort());
  });

  it('the Event is in the trash and the boost is for this battle only: back to 5000 afterwards', () => {
    const g = counterStep();
    use(g);
    drive(g, 'p1', { yes: false });
    finish(g);
    expect(trash(g)).toContain(BAZOOKA);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
