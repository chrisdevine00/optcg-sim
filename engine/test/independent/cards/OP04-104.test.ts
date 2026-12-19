/**
 * OP04-104 Sanji (Yellow Character, cost 4, 5000, Counter +1000, {The Vinsmoke Family}, <Strike>).
 * "[Blocker]"  "[Trigger] You may trash 1 card from your hand: Play this card."
 * No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passBlock } from '../helpers.ts';
import {
  chars,
  deck,
  fireTrigger,
  hand,
  kind,
  mine,
  payTriggerCost,
  skipTrigger,
  theirs,
  trash,
  triggerHit,
  triggerOffered,
  V,
} from './helpers-op04-ind-g5.ts';

const SANJI = 'OP04-104';
const LIFE = [SANJI, V.gordon, V.gordon];

describe('OP04-104 Sanji: [Blocker]; [Trigger] trash 1 from hand: play this card', () => {
  it('[Blocker]: redirects an attack on the Leader, Sanji rests and the Leader takes no damage', () => {
    const g = theirs(
      { characters: [SANJI], life: [V.gordon, V.gordon, V.gordon] },
      { characters: [V.c3] },
    );
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', SANJI)]);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', SANJI) });
    expect(g.card(g.find('p1', 'characters', SANJI)).rested).toBe(true);
    expect(g.life('p1')).toBe(3);
  });

  it('blocking a weaker 4000 attacker, Sanji (5000) survives and the attacker is not K.O.’d', () => {
    const g = theirs({ characters: [SANJI] }, { characters: [V.c2] });
    attack(g, g.find('p2', 'characters', V.c2), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', SANJI) });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(chars(g)).toEqual([SANJI]);
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });

  it('a rested Sanji cannot block', () => {
    const g = theirs({ characters: [{ card: SANJI, rested: true }] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
    passBlock(g);
  });

  it('[Trigger] paid: 1 hand card is trashed and Sanji is played, active', () => {
    const g = triggerHit({ life: LIFE, hand: [V.c3] });
    expect(kind(g)).toBe('trigger');
    fireTrigger(g);
    payTriggerCost(g, [g.find('p1', 'hand', V.c3)]);
    expect(chars(g)).toEqual([SANJI]);
    expect(trash(g)).toEqual([V.c3]);
    expect(g.card(g.find('p1', 'characters', SANJI)).rested).toBe(false);
    expect(g.life('p1')).toBe(2);
  });

  it('exactly 1 card is trashed when several are in hand, and I choose which', () => {
    const g = triggerHit({ life: LIFE, hand: [V.c3, V.c4, V.c5] });
    fireTrigger(g);
    payTriggerCost(g, [g.find('p1', 'hand', V.c4)]);
    expect(trash(g)).toEqual([V.c4]);
    expect(hand(g).sort()).toEqual([V.c3, V.c5].sort());
    expect(chars(g)).toEqual([SANJI]);
  });

  it('empty hand: the cost cannot be paid, so the [Trigger] cannot be activated', () => {
    const g = triggerHit({ life: LIFE, hand: [] });
    expect(triggerOffered(g)).toBe(false);
    skipTrigger(g);
    expect(chars(g)).toEqual([]);
    expect(hand(g)).toEqual([SANJI]);
  });

  it('[Trigger] declined: Sanji goes to hand, nothing is trashed', () => {
    const g = triggerHit({ life: LIFE, hand: [V.c3] });
    skipTrigger(g);
    expect(hand(g).sort()).toEqual([SANJI, V.c3].sort());
    expect(trash(g)).toEqual([]);
    expect(chars(g)).toEqual([]);
  });

  it('after the [Trigger] plays him, Sanji can block the opponent’s next attack that turn', () => {
    const g = triggerHit({ life: LIFE, hand: [V.c3] }, { characters: [V.c4] });
    fireTrigger(g);
    payTriggerCost(g, [g.find('p1', 'hand', V.c3)]);
    expect(kind(g)).toBe('main');
    attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', SANJI)]);
  });

  it('played from hand he has no [On Play]: nothing is asked and no card is drawn', () => {
    const g = mine({ hand: [SANJI], costArea: { active: 4, rested: 0 } });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SANJI) });
    while (kind(g) === 'choose') act(g, { type: 'done' });
    expect(kind(g)).toBe('main');
    expect(deck(g)).toHaveLength(15);
    expect(chars(g)).toEqual([SANJI]);
  });
});
