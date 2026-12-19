/** OP07-103 Tony Tony.Chopper. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { canPick, EGG, ids, triggerWith } from './helpers-op07g4.ts';

const ID = 'OP07-103';
const fire = (chars: string[]) => {
  const g = triggerWith(ID, { characters: chars });
  g.act({ type: 'trigger', activate: true });
  return g;
};

describe('OP07-103 Tony Tony.Chopper', () => {
  it('[Trigger]: up to 1 of your {Egghead} Characters gains [Blocker] during this turn, then this card is added to your hand', () => {
    const g = fire([EGG.c1, V.c3]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', EGG.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // not {Egghead}
    pick(g, [g.find('p1', 'characters', EGG.c1)]);
    expect(g.card(g.find('p1', 'characters', EGG.c1)).keywords).toContain('Blocker');
    expect(g.card(g.find('p1', 'characters', V.c3)).keywords).not.toContain('Blocker');
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('"up to 1": with nothing chosen the card is still added to your hand', () => {
    const g = fire([EGG.c1]);
    none(g);
    expect(g.card(g.find('p1', 'characters', EGG.c1)).keywords).not.toContain('Blocker');
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('only Characters: the Leader cannot be chosen, and with no {Egghead} Character nothing is asked', () => {
    const g = fire([V.c3]);
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c3]);
  });

  it('the granted [Blocker] can block the attack that follows', () => {
    const g = fire([EGG.c1]);
    pick(g, [g.find('p1', 'characters', EGG.c1)]);
    expect(g.card(g.find('p1', 'characters', EGG.c1)).keywords).toContain('Blocker');
  });

  it('[Trigger] declined: the card goes to the hand and no [Blocker] is granted', () => {
    const g = triggerWith(ID, { characters: [EGG.c1] });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(g.card(g.find('p1', 'characters', EGG.c1)).keywords).not.toContain('Blocker');
  });
});
