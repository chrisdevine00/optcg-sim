/**
 * OP04-113 Rabiyan (Yellow Character, cost 2, 3000, Counter +1000, {Big Mom Pirates}/{Homies},
 * <Special>). No effect text. "[Trigger] Play this card."
 * No official Q&A names this card. Scenery: Hera OP04-111 (trashes a {Homies} Character).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  abilities,
  canCounterWith,
  chars,
  fireTrigger,
  hand,
  kind,
  mine,
  skipTrigger,
  skipUnusable,
  theirs,
  trash,
  triggerHit,
  useCounter,
  V,
} from './helpers-op04-ind-g5.ts';

const RAB = 'OP04-113';

describe('OP04-113 Rabiyan: [Trigger] play this card', () => {
  it('[Trigger] activated: Rabiyan is played', () => {
    const g = triggerHit({ life: [RAB, V.gordon, V.gordon] });
    expect(kind(g)).toBe('trigger');
    fireTrigger(g);
    expect(chars(g)).toEqual([RAB]);
    expect(g.life('p1')).toBe(2);
    expect(kind(g)).toBe('main');
  });

  it('[Trigger] has no condition: works with a full Life area too', () => {
    const g = triggerHit({ life: [RAB, V.gordon, V.gordon, V.gordon, V.gordon] });
    fireTrigger(g);
    expect(chars(g)).toEqual([RAB]);
  });

  it('[Trigger] works with 0 Life left after the hit', () => {
    const g = triggerHit({ life: [RAB] });
    fireTrigger(g);
    expect(chars(g)).toEqual([RAB]);
    expect(g.life('p1')).toBe(0);
  });

  it('[Trigger] declined: Rabiyan goes to hand', () => {
    const g = triggerHit({ life: [RAB, V.gordon] });
    skipTrigger(g);
    expect(hand(g)).toEqual([RAB]);
    expect(chars(g)).toEqual([]);
  });

  it('enters active, so it is not rested after being played by the [Trigger]', () => {
    const g = triggerHit({ life: [RAB, V.gordon] });
    fireTrigger(g);
    expect(g.card(g.find('p1', 'characters', RAB)).rested).toBe(false);
  });

  it('printed stats: cost 2, 3000 power', () => {
    const g = mine({ hand: [RAB], costArea: { active: 2, rested: 0 } });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', RAB) });
    const c = g.card(g.find('p1', 'characters', RAB));
    expect(c.cost).toBe(2);
    expect(c.power).toBe(3000);
    expect(kind(g)).toBe('main');
  });

  it('has no text of its own: nothing can be activated on it', () => {
    const g = mine({ characters: [RAB] });
    expect(abilities(g, g.find('p1', 'characters', RAB))).toEqual([]);
  });

  it('as a hand card it is a Counter +1000 Character', () => {
    const g = theirs({ hand: [RAB], life: [V.gordon, V.gordon, V.gordon] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, g.find('p1', 'hand', RAB))).toBe(true);
    useCounter(g, g.find('p1', 'hand', RAB), g.leader('p1'));
    act(g, { type: 'endCounter' });
    // 5000 attacker vs 5000 + 1000 Leader: no damage
    expect(g.life('p1')).toBe(3);
    expect(trash(g)).toEqual([RAB]);
  });

  it('is a {Homies} Character: Hera can trash it as her cost', () => {
    const g = mine({ characters: ['OP04-111', RAB, { card: V.linlin, rested: true }] });
    const h = g.find('p1', 'characters', 'OP04-111');
    act(g, { type: 'activate', card: h, ability: abilities(g, h)[0]! });
    skipUnusable(g, 'p1');
    expect(trash(g)).toEqual([RAB]);
  });
});
