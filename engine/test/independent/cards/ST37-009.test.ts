/**
 * ST37-009 Igaram (Blue Character, cost 1, 2000, Counter +2000, {Alabasta}).
 * "If your {Alabasta} type Character would be removed from the field by your opponent's effect, you
 *  may place this Character at the bottom of the owner's deck instead."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import { bounce } from './st-b5/kit-stb5a.ts';
import {
  accept,
  at,
  atMain,
  chars,
  deck,
  decline,
  decision,
  dump,
  endBattle,
  act,
  hand,
  kind,
  LD,
  pos,
  trash,
  VN,
  AL,
} from './helpers-st37-38.ts';

const I = 'ST37-009';

/** p2 (Purple Leader, Lightning in hand) K.O.s `target` of p1. */
function koByEffect(g: ReturnType<typeof pos>, target: string) {
  lightning(g, target);
}

const setup = (p1chars: string[]) =>
  pos({ characters: p1chars }, { leader: LD.kaido, hand: ['OP09-077'] }, 'p2');

describe('ST37-009 Igaram', () => {
  it('an opposing K.O. effect on another {Alabasta} Character: Igaram goes to the deck bottom instead', () => {
    const g = setup([I, AL.c2]);
    koByEffect(g, at(g, 'p1', 'characters', AL.c2));
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    accept(g);
    expect(chars(g, 'p1')).toEqual([AL.c2]);
    expect(deck(g, 'p1').at(-1)).toBe(I);
    expect(deck(g, 'p1')).toHaveLength(11);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('"you may": declining lets the Character be K.O.\'d and Igaram stays', () => {
    const g = setup([I, AL.c2]);
    koByEffect(g, at(g, 'p1', 'characters', AL.c2));
    decline(g);
    expect(chars(g, 'p1')).toEqual([I]);
    expect(trash(g, 'p1')).toEqual([AL.c2]);
    expect(deck(g, 'p1')).toHaveLength(10);
  });

  it('a Character that is not {Alabasta} is not protected', () => {
    const g = setup([I, VN.c3]);
    koByEffect(g, at(g, 'p1', 'characters', VN.c3));
    expect(chars(g, 'p1')).toEqual([I]);
    expect(trash(g, 'p1')).toEqual([VN.c3]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it("Igaram itself, targeted by the effect, cannot replace itself: it is K.O.'d", () => {
    const g = setup([I]);
    koByEffect(g, at(g, 'p1', 'characters', I));
    if (kind(g) === 'optional') decline(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([I]);
  });

  it('removal by bouncing counts too (returns to hand: replaced by Igaram going to the deck)', () => {
    const g = pos({ characters: [I, AL.c2] }, { leader: 'OP17-039', hand: ['OP17-056'] }, 'p2');
    bounce(g, at(g, 'p1', 'characters', AL.c2));
    expect(kind(g)).toBe('optional');
    accept(g);
    expect(chars(g, 'p1')).toEqual([AL.c2]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(deck(g, 'p1').at(-1)).toBe(I);
  });

  it("trashing by an opponent's effect counts as removal too (ST37-017: trash up to 1 Character with 10000 base power or less)", () => {
    const g = pos({ characters: [I, AL.c2] }, { hand: ['ST37-017'], characters: [AL.c1] }, 'p2');
    act(g, { type: 'playCard', card: g.find('p2', 'hand', 'ST37-017') });
    while (
      kind(g) === 'choose' &&
      g.decider === 'p2' &&
      g.legal().some((a) => a.type === 'pick' && typeof a.choice === 'object')
    ) {
      g.act(g.legal().find((a) => a.type === 'pick')!);
    }
    if (kind(g) === 'choose' && g.decider === 'p2') {
      act(g, { type: 'pick', choice: at(g, 'p1', 'characters', AL.c2) });
      if (kind(g) === 'choose' && g.legal().some((a) => a.type === 'done'))
        act(g, { type: 'done' });
    }
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    accept(g);
    expect(chars(g, 'p1')).toEqual([AL.c2]);
    expect(deck(g, 'p1').at(-1)).toBe(I);
  });

  it('an effect of MY OWN that removes my Alabasta Character (bounce) is not replaced', () => {
    const g = pos({ leader: 'OP17-039', hand: ['OP17-056'], characters: [I, AL.c2] }, {});
    bounce(g, at(g, 'p1', 'characters', AL.c2));
    expect(kind(g)).not.toBe('optional');
    expect(hand(g, 'p1')).toEqual([AL.c2]);
    expect(chars(g, 'p1')).toEqual([I]);
  });

  it('a battle K.O. is not "by your opponent\'s effect": no replacement is offered', () => {
    const g = pos(
      { characters: [{ card: AL.c2, rested: true }, I] },
      { characters: [VN.c4] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c4),
      target: at(g, 'p1', 'characters', AL.c2),
    });
    endBattle(g);
    expect(decision(g)?.kind).not.toBe('optional');
    expect(chars(g, 'p1')).toEqual([I]);
    expect(trash(g, 'p1')).toEqual([AL.c2]);
    void dump;
  });
});
