/**
 * OP04-108 Charlotte Moscato (Yellow Character, cost 3, 4000, Counter +1000, {Big Mom Pirates},
 * <Slash>).
 * "[DON!! x1] This Character gains [Banish]."  "[Trigger] You may trash 1 card from your hand:
 * Play this card."
 * No official Q&A names this card. Scenery: Speed OP01-104 ([Trigger] Play this card.) as the
 * opponent's top Life card.
 */
import { describe, expect, it } from 'vitest';
import { attack, noDefence } from '../helpers.ts';
import {
  chars,
  fireTrigger,
  hand,
  kind,
  lifeCards,
  mine,
  payTriggerCost,
  skipTrigger,
  trash,
  triggerHit,
  triggerOffered,
  V,
} from './helpers-op04-ind-g5.ts';

const MOS = 'OP04-108';

function swing(don: number, top: string = V.c1) {
  const g = mine({ characters: [{ card: MOS, don }] }, { life: [top, V.c2, V.c3, V.c4] });
  attack(g, g.find('p1', 'characters', MOS), g.leader('p2'));
  return g;
}

describe('OP04-108 Charlotte Moscato: [DON!! x1] [Banish]; [Trigger] trash 1: play this card', () => {
  it('with 1 DON!! given it has [Banish]', () => {
    const g = mine({ characters: [{ card: MOS, don: 1 }] });
    expect(g.card(g.find('p1', 'characters', MOS)).keywords).toContain('Banish');
  });
  it('without DON!! it has no [Banish]', () => {
    const g = mine({ characters: [MOS] });
    expect(g.card(g.find('p1', 'characters', MOS)).keywords).not.toContain('Banish');
  });
  it('banished damage: the Life card is trashed, not added to the opponent’s hand', () => {
    const g = swing(1);
    noDefence(g);
    expect(lifeCards(g, 'p2')).toEqual([V.c2, V.c3, V.c4]);
    expect(trash(g, 'p2')).toEqual([V.c1]);
    expect(hand(g, 'p2')).toEqual([]);
  });
  it('banished damage activates no [Trigger] of the Life card', () => {
    const g = swing(1, V.speed);
    noDefence(g);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([V.speed]);
  });
  it('2 DON!! given still gives [Banish] ("x1" is a minimum)', () => {
    const g = swing(2);
    noDefence(g);
    expect(trash(g, 'p2')).toEqual([V.c1]);
    expect(hand(g, 'p2')).toEqual([]);
  });
  it('with [Banish] on a Character attack the target is simply K.O.’d (Banish concerns Life)', () => {
    const g = mine(
      { characters: [{ card: MOS, don: 1 }] },
      { characters: [{ card: V.c2, rested: true }] },
    );
    attack(g, g.find('p1', 'characters', MOS), g.find('p2', 'characters', V.c2));
    noDefence(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(g.life('p2')).toBe(4);
  });

  it('[Trigger] paid: trash 1 card, Moscato is played', () => {
    const g = triggerHit({ life: [MOS, V.gordon], hand: [V.c3] });
    fireTrigger(g);
    payTriggerCost(g, [g.find('p1', 'hand', V.c3)]);
    expect(chars(g)).toEqual([MOS]);
    expect(trash(g)).toEqual([V.c3]);
  });
  it('[Trigger] with an empty hand cannot be activated', () => {
    const g = triggerHit({ life: [MOS, V.gordon], hand: [] });
    expect(triggerOffered(g)).toBe(false);
    skipTrigger(g);
    expect(hand(g)).toEqual([MOS]);
  });
  it('[Trigger] declined: Moscato goes to hand', () => {
    const g = triggerHit({ life: [MOS, V.gordon], hand: [V.c3] });
    skipTrigger(g);
    expect(hand(g).sort()).toEqual([MOS, V.c3].sort());
    expect(chars(g)).toEqual([]);
  });
});
