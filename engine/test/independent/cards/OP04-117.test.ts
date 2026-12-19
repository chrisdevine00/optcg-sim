/**
 * OP04-117 Heavenly Fire (Yellow Event, cost 1, {The Four Emperors}/{Big Mom Pirates}).
 * "[Main] Add up to 1 of your opponent's Characters with a cost of 3 or less to the top or bottom
 * of your opponent's Life cards face-up."
 * "[Trigger] You may add 1 card from the top or bottom of your Life cards to your hand: Add up to 1
 * card from your hand to the top of your Life cards."
 * No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  choices,
  choose,
  chooseNone,
  donOf,
  fireTrigger,
  hand,
  kind,
  lifeCards,
  mine,
  optionIds,
  pickOpt,
  skipTrigger,
  trash,
  triggerHit,
  V,
} from './helpers-op04-ind-g5.ts';

const FIRE = 'OP04-117';

function cast(p2chars: string[], p2life: string[] = [V.c1, V.c2]) {
  const g = mine({ hand: [FIRE] }, { characters: p2chars, life: p2life });
  play(g, g.find('p1', 'hand', FIRE));
  return g;
}

describe('OP04-117 Heavenly Fire: [Main] put an opposing cost-3-or-less Character into their Life face-up; [Trigger] swap a Life card for a hand card', () => {
  it('[Main] top: the Character becomes the top Life card of the opponent, face-up; Event trashed, 1 DON!! spent', () => {
    const g = cast([V.c3, V.c4]);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([V.c3]);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(optionIds(g).sort()).toEqual(['bottom', 'top']);
    pickOpt(g, 'top');
    expect(lifeCards(g, 'p2')).toEqual([V.c3, V.c1, V.c2]);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
    expect(chars(g, 'p2')).toEqual([V.c4]);
    expect(trash(g)).toEqual([FIRE]);
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('[Main] bottom: the Character becomes the bottom Life card, face-up', () => {
    const g = cast([V.c2]);
    choose(g, [g.find('p2', 'characters', V.c2)]);
    pickOpt(g, 'bottom');
    expect(lifeCards(g, 'p2')).toEqual([V.c1, V.c2, V.c2]);
    expect(g.zone('p2', 'life')[2]!.faceUp).toBe(true);
  });

  it('[Main] offers cost 1, 2 and 3 but not cost 4', () => {
    const g = cast([V.c1, V.c2, V.c3, V.c4]);
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([V.c1, V.c2, V.c3].sort());
  });

  it('[Main] "up to 1": may choose nobody; the Event is still used up', () => {
    const g = cast([V.c1]);
    chooseNone(g);
    expect(g.life('p2')).toBe(2);
    expect(chars(g, 'p2')).toEqual([V.c1]);
    expect(trash(g)).toEqual([FIRE]);
  });

  it('[Main] moves only one Character', () => {
    const g = cast([V.c1, V.c2]);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    pickOpt(g, 'top');
    expect(g.life('p2')).toBe(3);
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });

  it('[Main] with only cost-4-or-more Characters: nothing can be taken', () => {
    const g = cast([V.c4, V.c5]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.life('p2')).toBe(2);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('[Trigger] top: the top Life card goes to hand, then a hand card goes on top of Life (face-down)', () => {
    const g = triggerHit({ life: [FIRE, V.c1, V.c2], hand: [V.c3] });
    fireTrigger(g);
    if (kind(g) === 'choose' && optionIds(g).length) pickOpt(g, 'top');
    // Life now: [c2] after the hit took the Event; the top card c1 is taken to hand
    expect(hand(g).sort()).toEqual([V.c1, V.c3].sort());
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', V.c3)]);
    expect(lifeCards(g)).toEqual([V.c3, V.c2]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
    expect(hand(g)).toEqual([V.c1]);
  });

  it('[Trigger] bottom: the bottom Life card goes to hand, the hand card goes on TOP', () => {
    const g = triggerHit({ life: [FIRE, V.c1, V.c2], hand: [V.c3] });
    fireTrigger(g);
    if (kind(g) === 'choose' && optionIds(g).length) pickOpt(g, 'bottom');
    choose(g, [g.find('p1', 'hand', V.c3)]);
    expect(lifeCards(g)).toEqual([V.c3, V.c1]);
    expect(hand(g)).toEqual([V.c2]);
  });

  it('[Trigger] "up to 1": after paying, adding no card is allowed', () => {
    const g = triggerHit({ life: [FIRE, V.c1, V.c2], hand: [V.c3] });
    fireTrigger(g);
    if (kind(g) === 'choose' && optionIds(g).length) pickOpt(g, 'top');
    chooseNone(g);
    expect(g.life('p1')).toBe(1);
    expect(hand(g).sort()).toEqual([V.c1, V.c3].sort());
  });

  it('[Trigger] "you may": not activating it changes neither Life nor hand (the Event goes to hand)', () => {
    const g = triggerHit({ life: [FIRE, V.c1, V.c2], hand: [V.c3] });
    skipTrigger(g);
    expect(lifeCards(g)).toEqual([V.c1, V.c2]);
    expect(hand(g).sort()).toEqual([FIRE, V.c3].sort());
  });

  it('[Trigger] not activated: the Event goes to hand', () => {
    const g = triggerHit({ life: [FIRE, V.c1], hand: [] });
    skipTrigger(g);
    expect(hand(g)).toEqual([FIRE]);
  });
});
