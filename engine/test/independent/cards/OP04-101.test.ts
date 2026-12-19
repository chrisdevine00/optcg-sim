/**
 * OP04-101 Carmel (Yellow Character, cost 2, 1000, Counter +1000, {The House of Lambs}, <Wisdom>).
 * "[Your Turn] [On Play] Draw 1 card."
 * "[Trigger] Play this card. Then, K.O. up to 1 of your opponent's Characters with a cost of 2 or less."
 * No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  choices,
  choose,
  chooseNone,
  deck,
  fireTrigger,
  hand,
  kind,
  mine,
  skipTrigger,
  trash,
  triggerHit,
  V,
} from './helpers-op04-ind-g5.ts';

const CARMEL = 'OP04-101';
const LIFE = [CARMEL, V.gordon, V.gordon];

describe('OP04-101 Carmel: [Your Turn][On Play] draw 1; [Trigger] play it, then K.O. a cost-2-or-less Character', () => {
  it('played from hand on my turn: draws 1 card (the top of the deck)', () => {
    const g = mine({ hand: [CARMEL], deck: [V.c7, ...Array<string>(14).fill(V.gordon)] });
    play(g, g.find('p1', 'hand', CARMEL));
    expect(hand(g)).toEqual([V.c7]);
    expect(deck(g)).toHaveLength(14);
    expect(chars(g)).toEqual([CARMEL]);
    expect(kind(g)).toBe('main');
  });

  it('played from hand on my turn: nothing is K.O.’d (that is the [Trigger] only)', () => {
    const g = mine({ hand: [CARMEL] }, { characters: [V.c1, V.c2] });
    play(g, g.find('p1', 'hand', CARMEL));
    expect(chars(g, 'p2').sort()).toEqual([V.c1, V.c2].sort());
  });

  it('[Trigger]: Carmel is played, then up to 1 Character with cost 2 or less is K.O.’d', () => {
    const g = triggerHit({ life: LIFE }, { characters: [V.c2, V.c3] });
    fireTrigger(g);
    expect(chars(g)).toEqual([CARMEL]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
  });

  it('[Trigger] K.O. targets: cost 1 and 2 are offered, cost 3 is not', () => {
    const g = triggerHit({ life: LIFE }, { characters: [V.c1, V.c2, V.c3] });
    fireTrigger(g);
    const offered = choices(g).map((i) => g.card(i).card);
    expect(offered.sort()).toEqual([V.c1, V.c2].sort());
  });

  it('[Trigger] "up to 1": may K.O. nothing, Carmel is still played', () => {
    const g = triggerHit({ life: LIFE }, { characters: [V.c1] });
    fireTrigger(g);
    chooseNone(g);
    expect(chars(g)).toEqual([CARMEL]);
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('[Trigger] with only cost-3-or-more Characters opposing: still played, nothing K.O.’d', () => {
    const g = triggerHit({ life: LIFE }, { characters: [V.c3, V.c4] });
    fireTrigger(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g)).toEqual([CARMEL]);
    expect(chars(g, 'p2').sort()).toEqual([V.c3, V.c4].sort());
  });

  it('[Trigger] on the opponent’s turn: only one Character is K.O.’d', () => {
    const g = triggerHit({ life: LIFE }, { characters: [V.c1, V.c2] });
    fireTrigger(g);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });

  it('[Your Turn] [On Play] does not draw when Carmel is played by the [Trigger] on the opponent’s turn', () => {
    const g = triggerHit({ life: LIFE }, { characters: [V.c1] });
    fireTrigger(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(15);
  });

  it('[Trigger] declined: Carmel goes to hand, nothing is played or K.O.’d', () => {
    const g = triggerHit({ life: LIFE }, { characters: [V.c1] });
    skipTrigger(g);
    expect(hand(g)).toEqual([CARMEL]);
    expect(chars(g)).toEqual([]);
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });
});
