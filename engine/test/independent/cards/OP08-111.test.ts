/**
 * OP08-111 S-Shark (Yellow Character, cost 4, 5000, Counter +1000, {Egghead}/{Seraphim}).
 * "[DON!! x1] [When Attacking] Your opponent cannot activate [Blocker] during this battle."
 * "[Trigger] You may trash 1 card from your hand: If you have 2 or less Life cards, play this card."
 * Scenery: OP09-072 Franky (Purple, cost 4, 5000, [Blocker]).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passBlock, takeDamage } from '../helpers.ts';
import {
  chars,
  count,
  deck,
  drive,
  hand,
  kind,
  mine,
  trash,
  triggerHit,
  V,
} from './helpers-op08-ind-g4.ts';

const SHARK = 'OP08-111';

/** Shark on p1's field with `don` DON!! given, p2 has a Blocker Franky. Shark attacks p2's Leader. */
function swing(don: number) {
  const g = mine({ characters: [{ card: SHARK, don }, V.c3] }, { characters: [V.blocker] });
  attack(g, g.find('p1', 'characters', SHARK), g.leader('p2'));
  return g;
}

describe('OP08-111 S-Shark: [DON!! x1][When Attacking] no [Blocker]; [Trigger] trash 1: play if 2 or less Life', () => {
  it('with 1 DON!! given: the opponent’s [Blocker] cannot be activated in this battle', () => {
    const g = swing(1);
    expect(blockers(g)).toEqual([]);
  });

  it('with 2 DON!! given: still no [Blocker] ("x1" means at least 1)', () => {
    const g = swing(2);
    expect(blockers(g)).toEqual([]);
  });

  it('without DON!! given the [When Attacking] does not apply: the [Blocker] may block', () => {
    const g = swing(0);
    expect(blockers(g)).toEqual([g.find('p2', 'characters', V.blocker)]);
  });

  it('the restriction is only for this battle: another attacker of mine may be blocked later', () => {
    const g = swing(1);
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    takeDamage(g);
    expect(kind(g)).toBe('main');
    attack(g, g.find('p1', 'characters', V.c3), g.leader('p2'));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', V.blocker)]);
  });

  it('with the [Blocker] unable to act, the attack on the Leader goes through to the Life', () => {
    const g = swing(1);
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    takeDamage(g);
    expect(count(g, 'p2', 'life')).toBe(3);
  });

  it('[Trigger] with 3 Life before the hit (2 after): pays 1 hand card and plays S-Shark', () => {
    const g = triggerHit({ life: [SHARK, V.gordon, V.gordon], hand: [V.c3] });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c3)] });
    expect(chars(g)).toEqual([SHARK]);
    expect(trash(g)).toEqual([V.c3]);
  });

  it('[Trigger] with 4 Life before the hit (3 after): the card is not played', () => {
    const g = triggerHit({ life: [SHARK, V.gordon, V.gordon, V.gordon], hand: [V.c3] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c3)] });
    expect(chars(g)).toEqual([]);
  });

  it('[Trigger] with 1 Life left after the hit: plays', () => {
    const g = triggerHit({ life: [SHARK, V.gordon], hand: [V.c3] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c3)] });
    expect(chars(g)).toEqual([SHARK]);
  });

  it('[Trigger] declined: S-Shark goes to the hand, nothing is played', () => {
    const g = triggerHit({ life: [SHARK, V.gordon, V.gordon], hand: [V.c3] });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g).sort()).toEqual([SHARK, V.c3].sort());
    expect(chars(g)).toEqual([]);
    expect(deck(g)).toHaveLength(15);
  });
});
