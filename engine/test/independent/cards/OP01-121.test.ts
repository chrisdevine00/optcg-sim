/**
 * OP01-121 Yamato (Green Character, cost 5, 5000, Counter +1000, {Land of Wano}).
 * "Also treat this card's name as [Kouzuki Oden] according to the rules. [Double Attack] (This card
 * deals 2 damage.) [Banish] (When this card deals damage, the target card is trashed without
 * activating its Trigger.)"
 * Scenery: OP02-031 Kouzuki Toki (Red, cost 1): "If you have a [Kouzuki Oden] Character, this
 * Character gains [Blocker]." OP01-104 Speed: Purple, "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import { act, chars, hand, kind, mine, SC, trash } from './helpers-op01-ind-g5.ts';

const U = 'OP01-121';
const TOKI = 'OP02-031';

/** p1's Yamato attacks p2's Leader. p2's Life is `life` (top first). Stops at the Block Step. */
function yamatoAttacks(life: string[], p2: Parameters<typeof mine>[1] = {}) {
  const g = mine({ characters: [U] }, { life, ...p2 });
  act(g, { type: 'attack', attacker: g.find('p1', 'characters', U), target: g.leader('p2') });
  return g;
}

function through(g: ReturnType<typeof mine>) {
  act(g, { type: 'block', blocker: null });
  act(g, { type: 'endCounter' });
}

describe('OP01-121 Yamato', () => {
  it('lists [Double Attack] and [Banish] among its keywords', () => {
    const g = mine({ characters: [U] });
    const kw = g.card(g.find('p1', 'characters', U)).keywords;
    expect(kw).toContain('Double Attack');
    expect(kw).toContain('Banish');
  });

  it('[Double Attack]: an unblocked hit on the Leader deals 2 damage', () => {
    const g = yamatoAttacks([SC.sai, SC.sai, SC.sai, SC.sai]);
    through(g);
    while (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
    expect(g.life('p2')).toBe(2);
  });

  it('[Banish]: the Life cards it damages are trashed, not added to the hand', () => {
    const g = yamatoAttacks([SC.sai, SC.marco, SC.sunny, SC.sunny]);
    through(g);
    while (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
    expect(hand(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2').sort()).toEqual([SC.marco, SC.sai].sort());
  });

  it('[Banish]: the trashed Life card’s [Trigger] is not offered', () => {
    const g = yamatoAttacks(['OP01-104', 'OP01-104', SC.sunny, SC.sunny], { leader: 'ST04-001' });
    through(g);
    expect(kind(g)).not.toBe('trigger');
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.life('p2')).toBe(2);
  });

  it('[Double Attack]: against 1 Life it takes the last Life card and the game goes on', () => {
    const g = yamatoAttacks([SC.sai]);
    through(g);
    expect(g.life('p2')).toBe(0);
    expect(kind(g)).not.toBe('gameOver');
  });

  it('a hit on a Character is a plain K.O. (Double Attack is damage to Life only) and Yamato lives on', () => {
    const g = mine({ characters: [U] }, { characters: [{ card: SC.marco, rested: true }] });
    act(g, {
      type: 'attack',
      attacker: g.find('p1', 'characters', U),
      target: g.find('p2', 'characters', SC.marco),
    });
    act(g, { type: 'block', blocker: null });
    while (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.life('p2')).toBe(4);
  });

  it('the name is also [Kouzuki Oden]: Kouzuki Toki gains [Blocker] while Yamato is on the field', () => {
    const g = mine({ characters: [U, TOKI] });
    expect(g.card(g.find('p1', 'characters', TOKI)).keywords).toContain('Blocker');
  });

  it('control: Kouzuki Toki has no [Blocker] without a [Kouzuki Oden] Character', () => {
    const g = mine({ characters: [TOKI, SC.sai] });
    expect(g.card(g.find('p1', 'characters', TOKI)).keywords).not.toContain('Blocker');
  });

  it('the Counter value of 1000 is printed on the card (a hand copy can be used as a Counter)', () => {
    const g = mine({ hand: [U] });
    expect(g.card(g.find('p1', 'hand', U)).counter).toBe(1000);
  });
});
