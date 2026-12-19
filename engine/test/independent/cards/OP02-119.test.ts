/**
 * OP02-119 Meteor Volcano (Navy Event, cost 2).
 * "[Main] K.O. up to 1 of your opponent's Characters with a cost of 1 or less."
 * "[Trigger] Draw 2 cards and trash 1 card from your hand."
 * Scenery: OP02-112 Bell-mere (-1 cost); vanilla Characters OP02-060 (V.c1, cost 1), OP01-012
 * (V.c2, cost 2), OP01-023 (V.c3, cost 3).
 */
import { describe, expect, it } from 'vitest';
import {
  bellmere,
  C,
  canTrigger,
  chars,
  choices,
  choose,
  chooseNone,
  count,
  donOf,
  drive,
  fireTrigger,
  hand,
  mine,
  offeredCards,
  play,
  playAndChoose,
  skipTrigger,
  trash,
  triggerHit,
  V,
} from './helpers-op02-ind-g5.ts';

const MV = C.volcano;

describe('OP02-119 Meteor Volcano: [Main] K.O. cost 1 or less; [Trigger] draw 2, trash 1', () => {
  it('[Main] K.O.s a cost 1 Character; the Event costs 2 DON!! and goes to the trash', () => {
    const g = mine({ hand: [MV] }, { characters: [V.c1, V.c3] });
    playAndChoose(g, g.find('p1', 'hand', MV), [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(trash(g, 'p2')).toEqual([V.c1]);
    expect(trash(g)).toEqual([MV]);
    expect(donOf(g, 'p1').rested).toBe(2);
  });

  it('a cost 2 Character is not a legal target', () => {
    const g = mine({ hand: [MV] }, { characters: [V.c1, V.c2] });
    play(g, g.find('p1', 'hand', MV));
    expect(offeredCards(g)).toEqual([V.c1]);
  });

  it('only a cost 2 or 3 Character around: no target and nothing is K.O.d', () => {
    const g = mine({ hand: [MV] }, { characters: [V.c2, V.c3] });
    play(g, g.find('p1', 'hand', MV));
    drive(g, 'p1');
    expect(chars(g, 'p2').sort()).toEqual([V.c2, V.c3].sort());
  });

  it('the current cost counts: Bell-mere lowers a cost 2 Character to 1 and it can be K.O.d', () => {
    const g = mine({ hand: [MV], characters: [C.bellmere] }, { characters: [V.c2] });
    bellmere(g, g.find('p2', 'characters', V.c2), g.find('p1', 'characters', C.bellmere));
    playAndChoose(g, g.find('p1', 'hand', MV), [g.find('p2', 'characters', V.c2)]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('"up to 1": choosing nobody K.O.s nothing', () => {
    const g = mine({ hand: [MV] }, { characters: [V.c1] });
    play(g, g.find('p1', 'hand', MV));
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('only 1 of 2 eligible Characters is K.O.d', () => {
    const g = mine({ hand: [MV] }, { characters: [V.c1, V.c1] });
    play(g, g.find('p1', 'hand', MV));
    choose(g, [g.zone('p2', 'characters')[0]!.instance]);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('your own cost 1 Characters are not offered', () => {
    const g = mine({ hand: [MV], characters: [V.c1] }, { characters: [V.c1] });
    play(g, g.find('p1', 'hand', MV));
    expect(choices(g)).toEqual([g.find('p2', 'characters', V.c1)]);
  });

  it('[Trigger] draws 2 and trashes 1: hand 1, deck down by 2, the Event and 1 card in the trash', () => {
    const g = triggerHit({ life: [MV, V.gordon, V.gordon], hand: [] });
    const deckBefore = count(g, 'p1', 'deck');
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    drive(g, 'p1');
    expect(count(g, 'p1', 'deck')).toBe(deckBefore - 2);
    expect(hand(g).length).toBe(1);
    expect(trash(g).length).toBe(2);
    expect(trash(g)).toContain(MV);
  });

  it('[Trigger] declined: the Event is added to the hand and nothing is drawn', () => {
    const g = triggerHit({ life: [MV, V.gordon, V.gordon], hand: [] });
    const deckBefore = count(g, 'p1', 'deck');
    skipTrigger(g);
    expect(hand(g)).toEqual([MV]);
    expect(count(g, 'p1', 'deck')).toBe(deckBefore);
  });
});
