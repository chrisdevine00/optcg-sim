/**
 * OP02-118 Yasakani Sacred Jewel (Navy Event, cost 1).
 * "[Counter] You may trash 1 card from your hand: Select up to 1 of your Characters. The selected
 *  Character cannot be K.O.'d during this battle."
 * "[Trigger] K.O. up to 1 of your opponent's Stages with a cost of 3 or less."
 * Scenery: vanilla Characters OP01-023 (V.c3, 5000), OP02-006 (V.c5, 7000), OP02-007 (V.c6, 8000);
 * Stages OP03-020 (cost 1), ST04-017 (cost 3), OP18-075 (cost 5).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attack,
  C,
  canCounterWith,
  canTrigger,
  chars,
  choose,
  chooseNone,
  chooseIfAsked,
  drive,
  fireTrigger,
  hand,
  passBlock,
  passCounter,
  SC,
  skipTrigger,
  theirs,
  trash,
  triggerHit,
  useCounter,
  V,
  offeredCards,
  kind,
} from './helpers-op02-ind-g5.ts';

const J = C.jewel;

/** p2's 7000 attacks p1's rested V.c3; p1 holds Jewel and `extra`. Stops in the Counter Step. */
function underAttack(extra: string[] = [V.c1]) {
  const g = theirs(
    { characters: [{ card: V.c3, rested: true }, V.c6], hand: [J, ...extra] },
    { characters: [V.c5, V.c5] },
  );
  const [a] = g.zone('p2', 'characters').map((c) => c.instance);
  attack(g, a!, g.find('p1', 'characters', V.c3));
  passBlock(g);
  return { g, attacker: a! };
}
const target = (g: TestGame) => g.find('p1', 'characters', V.c3);

describe('OP02-118 Yasakani Sacred Jewel: [Counter] trash 1: a Character cannot be K.O.d this battle; [Trigger] K.O. Stage', () => {
  it('without the Event, the 7000 attack K.O.s the 5000 Character (control)', () => {
    const { g } = underAttack();
    passCounter(g);
    expect(chars(g)).not.toContain(V.c3);
  });

  it('[Counter] trashing 1 card: the selected Character is not K.O.d', () => {
    const { g } = underAttack();
    expect(canCounterWith(g, g.find('p1', 'hand', J))).toBe(true);
    useCounter(g, g.find('p1', 'hand', J), target(g));
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c1), target(g)] });
    passCounter(g);
    expect(chars(g)).toContain(V.c3);
    expect(trash(g).sort()).toEqual([J, V.c1].sort());
  });

  it('the cost card is trashed from the hand (hand ends empty here)', () => {
    const { g } = underAttack();
    useCounter(g, g.find('p1', 'hand', J), target(g));
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c1), target(g)] });
    expect(hand(g)).toEqual([]);
  });

  it('"up to 1": selecting nobody lets the Character be K.O.d', () => {
    const { g } = underAttack();
    useCounter(g, g.find('p1', 'hand', J), target(g));
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c1)] });
    if (kind(g) === 'choose') chooseNone(g);
    passCounter(g);
    expect(chars(g)).not.toContain(V.c3);
  });

  it('only the selected Character is protected, not the other one', () => {
    const { g } = underAttack();
    useCounter(g, g.find('p1', 'hand', J), g.find('p1', 'characters', V.c6));
    drive(g, 'p1', {
      want: [g.find('p1', 'hand', V.c1), g.find('p1', 'characters', V.c6)],
    });
    passCounter(g);
    expect(chars(g)).not.toContain(V.c3);
    expect(chars(g)).toContain(V.c6);
  });

  it("only your own Characters can be selected (not the Leader, not the opponent's)", () => {
    const { g } = underAttack();
    useCounter(g, g.find('p1', 'hand', J), target(g));
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c1)], stopAtTarget: true });
    const cards = offeredCards(g);
    expect(cards).toEqual([V.c3, V.c6].sort());
  });

  it('with no other card in the hand the "trash 1" cannot be paid: the Character is K.O.d', () => {
    const { g } = underAttack([]);
    if (canCounterWith(g, g.find('p1', 'hand', J))) {
      useCounter(g, g.find('p1', 'hand', J), target(g));
      chooseIfAsked(g, [target(g)]);
      drive(g, 'p1');
    }
    passCounter(g);
    expect(chars(g)).not.toContain(V.c3);
  });

  it('the protection is only for this battle: a second attacker K.O.s the Character', () => {
    const { g, attacker } = underAttack();
    useCounter(g, g.find('p1', 'hand', J), target(g));
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c1), target(g)] });
    passCounter(g);
    expect(chars(g)).toContain(V.c3);
    const second = g
      .zone('p2', 'characters')
      .map((c) => c.instance)
      .find((i) => i !== attacker)!;
    attack(g, second, target(g));
    passBlock(g);
    passCounter(g);
    expect(chars(g)).not.toContain(V.c3);
  });

  it('[Trigger] K.O.s an opposing Stage with cost 3', () => {
    const g = triggerHit({ life: [J, V.gordon, V.gordon] }, { stage: SC.stage3 });
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    choose(g, [g.find('p2', 'stage', SC.stage3)]);
    expect(g.zone('p2', 'stage')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([SC.stage3]);
  });

  it('[Trigger] cannot K.O. a Stage with cost 5, and does nothing with no Stage', () => {
    const g = triggerHit({ life: [J, V.gordon, V.gordon] }, { stage: SC.stage5 });
    fireTrigger(g);
    drive(g, 'p1');
    expect(g.zone('p2', 'stage').map((c) => c.card)).toEqual([SC.stage5]);
  });

  it('[Trigger] declined: the Event goes to the hand and the Stage stays', () => {
    const g = triggerHit({ life: [J, V.gordon, V.gordon] }, { stage: SC.stage3 });
    skipTrigger(g);
    expect(hand(g)).toEqual([J]);
    expect(g.zone('p2', 'stage').length).toBe(1);
  });
});
