/**
 * OP04-095 Barrier!! (Black Event, cost 1, {Dressrosa}{Barto Club}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then, if
 *  you have 15 or more cards in your trash, that card gains an additional +2000 power during this battle."
 * "[Trigger] Draw 2 cards and trash 1 card from your hand."
 * Official Q&A (OP-04): at 14 trash cards the Event itself makes 15, so +4000 total; with 15 or more
 * you still cannot give +2000 to two cards.
 * Scenery: ST04-001 Kaido (my Leader, 5000), ST01-001 Luffy (opponent Leader, 5000), vanilla Characters.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  canCounterWith,
  choiceCards,
  choose,
  drive,
  hand,
  kind,
  theirs,
  triggerHit,
  useCounter,
  V,
} from './helpers-op04-ind-g4.ts';

const EV = 'OP04-095';
const pile = (n: number) => Array.from({ length: n }, () => V.komachiyo);

function game(trashN: number, p1: object = {}) {
  const g = theirs({ hand: [EV], trash: pile(trashN), ...p1 }, {});
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  return g;
}

function use(g: ReturnType<typeof game>, target = g.leader('p1')) {
  useCounter(g, g.find('p1', 'hand', EV), target);
  drive(g, 'p1', { want: [target] });
}

describe('OP04-095 Barrier!!: [Counter] +2000 this battle, +2000 more with 15+ trash', () => {
  it('under 15 trash: +2000 on the Leader', () => {
    const g = game(0);
    expect(canCounterWith(g, g.find('p1', 'hand', EV))).toBe(true);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('13 trash cards plus the Event = 14: only +2000', () => {
    const g = game(13);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('Q&A: 14 trash cards plus the Event = 15: +4000 in total on the same card', () => {
    const g = game(14);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('with many more than 15 trash cards the extra bonus is still just +2000 (+4000 total)', () => {
    const g = game(25);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('Q&A: only one card is chosen; the second Character gets nothing', () => {
    const g = game(20, { characters: [V.c3, V.c4] });
    const a = g.find('p1', 'characters', V.c3);
    const b = g.find('p1', 'characters', V.c4);
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    drive(g, 'p1', { stopAtTarget: true });
    choose(g, [a]);
    expect(choiceCards(g)).toEqual([]);
    expect(g.power(a)).toBe(9000);
    expect(g.power(b)).toBe(6000);
  });

  it('with 15+ trash both bonuses go to the card that got the first +2000 (a Character, not the Leader)', () => {
    const g = game(20, { characters: [V.c3] });
    const c = g.find('p1', 'characters', V.c3);
    use(g, c);
    expect(g.power(c)).toBe(9000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('+4000 turns a 5000 vs 5000 attack into no damage', () => {
    const g = game(14);
    use(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('"during this battle": the bonus ends with the battle', () => {
    const g = game(14);
    use(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: draws 2 cards and trashes 1 card from the hand (net +1 in hand)', () => {
    const g = triggerHit({ life: [EV, V.gordon, V.gordon, V.gordon] }, {});
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1');
    expect(kind(g)).toBe('main');
    expect(hand(g)).toHaveLength(1);
  });
});
