/**
 * OP04-116 Diable Jambe Joue Shot (Yellow Event, cost 3, {The Vinsmoke Family}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +6000 power during this battle. Then,
 * if you and your opponent have a total of 4 or less Life cards, K.O. up to 1 of your opponent's
 * Characters with a cost of 2 or less."
 * "[Trigger] Draw 1 card."
 * No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  canCounterWith,
  chars,
  chooseIfAsked,
  choices,
  choose,
  chooseNone,
  deck,
  donOf,
  fireTrigger,
  hand,
  kind,
  skipTrigger,
  theirs,
  trash,
  triggerHit,
  useCounter,
  V,
} from './helpers-op04-ind-g5.ts';

const JAMBE = 'OP04-116';
const L = (n: number) => Array<string>(n).fill(V.gordon);

/** p2's 5000 Leader attacks p1's Leader; p1 is in the Counter Step holding the Event. */
function battle(p1life: number, p2life: number, p2chars: string[] = [V.c1, V.c2, V.c3]) {
  const g = theirs({ hand: [JAMBE], life: L(p1life) }, { characters: p2chars, life: L(p2life) });
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  return g;
}
/** Use the Event on my Leader: the boost target is picked while it resolves. */
function counter(g: ReturnType<typeof battle>) {
  useCounter(g, g.find('p1', 'hand', JAMBE), g.leader('p1'));
  chooseIfAsked(g, [g.leader('p1')]);
}

describe('OP04-116 Diable Jambe Joue Shot: [Counter] +6000 this battle, then K.O. a cost-2-or-less Character at 4 or less total Life; [Trigger] draw', () => {
  it('+6000 to my Leader: the 5000 attacker no longer deals damage', () => {
    const g = battle(3, 3);
    expect(canCounterWith(g, g.find('p1', 'hand', JAMBE))).toBe(true);
    counter(g);
    expect(g.power(g.leader('p1'))).toBe(11000);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(3);
    expect(donOf(g, 'p1').rested).toBe(3);
    expect(trash(g)).toEqual([JAMBE]);
  });

  it('total Life exactly 4 (2 + 2): K.O. up to 1 Character with cost 2 or less, not cost 3', () => {
    const g = battle(2, 2);
    counter(g);
    expect(kind(g)).toBe('choose');
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([V.c1, V.c2].sort());
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(chars(g, 'p2').sort()).toEqual([V.c1, V.c3].sort());
    expect(trash(g, 'p2')).toEqual([V.c2]);
  });

  it('total Life 5 (3 + 2): no K.O. is offered, the +6000 still applies', () => {
    const g = battle(3, 2);
    counter(g);
    expect(kind(g)).not.toBe('choose');
    expect(chars(g, 'p2')).toHaveLength(3);
    expect(g.power(g.leader('p1'))).toBe(11000);
  });

  it('total Life 0 and 1 count as 4 or less', () => {
    const g = battle(1, 0);
    counter(g);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('total Life 6 (3 + 3): no K.O.', () => {
    const g = battle(3, 3);
    counter(g);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = battle(2, 2);
    counter(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('only one Character is K.O.’d', () => {
    const g = battle(2, 2);
    counter(g);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('the power bonus lasts only during this battle', () => {
    const g = battle(3, 3);
    counter(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the bonus may go on a Character instead of the Leader', () => {
    const g = theirs(
      { hand: [JAMBE], characters: [{ card: V.c3, rested: true }], life: L(3) },
      { characters: [V.c1], life: L(3) },
    );
    attack(g, g.find('p2', 'characters', V.c1), g.find('p1', 'characters', V.c3));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', JAMBE), g.find('p1', 'characters', V.c3));
    chooseIfAsked(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(11000);
  });

  it('[Trigger]: draws 1 card (the top of the deck)', () => {
    const g = triggerHit({
      life: [JAMBE, V.gordon],
      deck: [V.c7, ...Array<string>(14).fill(V.gordon)],
    });
    fireTrigger(g);
    expect(hand(g)).toEqual([V.c7]);
    expect(deck(g)).toHaveLength(14);
  });

  it('[Trigger] declined: the Event goes to hand and nothing is drawn', () => {
    const g = triggerHit({ life: [JAMBE, V.gordon] });
    skipTrigger(g);
    expect(hand(g)).toEqual([JAMBE]);
    expect(deck(g)).toHaveLength(15);
  });
});
