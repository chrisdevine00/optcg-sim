/**
 * OP03-113 Charlotte Perospero (Yellow Character, cost 3, 5000, no Counter, <Special>, {Big Mom Pirates}).
 * "[On K.O.] Look at 3 cards from the top of your deck; reveal up to 1 {Big Mom Pirates} type card
 *  and add it to your hand. Then, place the rest at the bottom of your deck in any order."
 * "[Trigger] You may trash 1 card from your hand: Play this card."
 * Scenery: OP08-065 Smoothie and OP03-107 Galette are {Big Mom Pirates}; OP04-007 Sanji is not.
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  canTrigger,
  chars,
  choices,
  chooseNone,
  deck,
  drive,
  fireTrigger,
  hand,
  kind,
  offeredCards,
  skipTrigger,
  theirs,
  trash,
  triggerHit,
  V,
} from './helpers-op03-ind-g5.ts';
import { choose } from './kit.ts';

const PERO = 'OP03-113';
const BMP = V.bmp7;
const GAL = 'OP03-107';
const FOURTH = 'OP03-107';

/** p2's 6000 Character K.O.s the rested Perospero. */
function koInBattle(top3: string[] = [BMP, V.c2, V.c3]) {
  const g = theirs(
    {
      characters: [{ card: PERO, rested: true }],
      deck: [...top3, FOURTH, ...Array(10).fill(V.gordon)],
    },
    { characters: [V.c4] },
  );
  act(g, {
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c4),
    target: g.find('p1', 'characters', PERO),
  });
  return g;
}
function afterBlockSteps(g: ReturnType<typeof koInBattle>) {
  act(g, { type: 'block', blocker: null });
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('OP03-113 Charlotte Perospero: [On K.O.] look at 3, add a Big Mom Pirates card; [Trigger] trash 1: Play', () => {
  it('K.O.’d in battle: offers only the {Big Mom Pirates} cards of the top 3', () => {
    const g = afterBlockSteps(koInBattle([BMP, V.c2, GAL]));
    expect(chars(g)).toEqual([]);
    expect(offeredCards(g)).toEqual([BMP, GAL].sort());
  });

  it('adds the chosen card to the hand', () => {
    const g = afterBlockSteps(koInBattle());
    choose(g, [g.find('p1', 'deck', BMP)]);
    drive(g, 'p1');
    expect(hand(g)).toEqual([BMP]);
  });

  it('only the top 3 are looked at: a Big Mom Pirates card in 4th place is not offered', () => {
    const g = afterBlockSteps(koInBattle([V.c2, V.c3, BMP]));
    const cards = choices(g).map((i) => g.card(i).card);
    expect(cards).toEqual([BMP]);
    expect(cards).not.toContain(FOURTH);
    expect(deck(g)).toHaveLength(14);
  });

  it('a non-{Big Mom Pirates} card cannot be added', () => {
    const g = afterBlockSteps(koInBattle([V.c2, V.c3, V.sanji]));
    drive(g, 'p1');
    expect(hand(g)).toEqual([]);
  });

  it('"up to 1": may add nothing; all 3 cards go to the bottom', () => {
    const g = afterBlockSteps(koInBattle());
    chooseNone(g);
    drive(g, 'p1');
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(14);
    expect(deck(g)[0]).toBe(FOURTH);
    expect(deck(g).slice(-3).sort()).toEqual([BMP, V.c2, V.c3].sort());
  });

  it('the rest go to the bottom of the deck after one is added', () => {
    const g = afterBlockSteps(koInBattle());
    choose(g, [g.find('p1', 'deck', BMP)]);
    drive(g, 'p1');
    expect(deck(g)).toHaveLength(13);
    expect(deck(g).slice(-2).sort()).toEqual([V.c2, V.c3].sort());
  });

  it('it also fires when K.O.’d by an effect (Thunder Bolt, OP03-121, cost 5 or less)', () => {
    const g = theirs(
      { characters: [PERO], deck: [BMP, V.c2, V.c3, ...Array(12).fill(V.gordon)] },
      { leader: 'ST07-001', hand: ['OP03-121'], life: [V.c4, V.c5, V.c6, V.c3] },
    );
    play(g, g.find('p2', 'hand', 'OP03-121'));
    drive(g, 'p2', { want: [g.find('p1', 'characters', PERO)] });
    expect(chars(g)).toEqual([]);
    expect(offeredCards(g)).toEqual([BMP]);
  });

  it('[Trigger] paying 1 hand card plays Perospero', () => {
    const g = triggerHit({ life: [PERO, V.gordon, V.gordon], hand: [V.c3] });
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    drive(g, 'p1');
    expect(chars(g)).toEqual([PERO]);
    expect(trash(g)).toEqual([V.c3]);
  });

  it('[Trigger] declined: Perospero goes to the hand', () => {
    const g = triggerHit({ life: [PERO, V.gordon, V.gordon], hand: [V.c3] });
    skipTrigger(g);
    expect(hand(g).sort()).toEqual([PERO, V.c3].sort());
  });

  it('[Trigger] with an empty hand: Perospero cannot be played', () => {
    const g = triggerHit({ life: [PERO, V.gordon, V.gordon], hand: [] });
    if (canTrigger(g)) {
      fireTrigger(g);
      drive(g, 'p1');
    } else skipTrigger(g);
    expect(chars(g)).toEqual([]);
  });
});
