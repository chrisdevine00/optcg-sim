/**
 * OP04-100 Capone"Gang"Bege (Yellow Character, cost 3, 3000, Counter +2000, {Firetank Pirates},
 * <Ranged>). No effect text.
 * "[Trigger] Up to 1 of your opponent's Leader or Character cards cannot attack during this turn."
 * No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  canAttackAny,
  canCounterWith,
  choices,
  choose,
  chooseNone,
  endTurnFor,
  fireTrigger,
  hand,
  kind,
  mine,
  skipTrigger,
  theirs,
  triggerHit,
  useCounter,
  V,
} from './helpers-op04-ind-g5.ts';

const BEGE = 'OP04-100';
const LIFE = [BEGE, V.gordon, V.gordon];

/** p2's Leader hits p1; p1 fires Bege's [Trigger]. p2 has Characters a and b ready to attack. */
function fired() {
  const g = triggerHit({ life: LIFE }, { characters: [V.c3, V.c4] });
  fireTrigger(g);
  return g;
}

describe('OP04-100 Capone"Gang"Bege: [Trigger] up to 1 opposing Leader/Character cannot attack this turn', () => {
  it('offers the opponent’s Leader and each of their Characters, not my own cards', () => {
    const g = fired();
    expect(kind(g)).toBe('choose');
    const want = [
      g.leader('p2'),
      g.find('p2', 'characters', V.c3),
      g.find('p2', 'characters', V.c4),
    ];
    expect(choices(g).sort()).toEqual([...want].sort());
  });

  it('the chosen Character cannot attack this turn, the other one still can', () => {
    const g = fired();
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(kind(g)).toBe('main');
    expect(canAttackAny(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canAttackAny(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('a chosen Character is also barred when the Leader is the attacker that triggered it', () => {
    const g = fired();
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).cannotAttack).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c3)).cannotAttack).toBeFalsy();
  });

  it('can bar the opponent’s Leader: after a Character’s attack, the Leader cannot attack', () => {
    const g = theirs({ life: LIFE }, { characters: [V.c3, V.c4] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    fireTrigger(g);
    choose(g, [g.leader('p2')]);
    expect(canAttackAny(g, g.leader('p2'))).toBe(false);
    expect(canAttackAny(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('"up to 1": choosing nobody bars nobody', () => {
    const g = fired();
    chooseNone(g);
    expect(canAttackAny(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canAttackAny(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('only one card is barred even with several candidates', () => {
    const g = fired();
    choose(g, [g.find('p2', 'characters', V.c3)]);
    const barred = [g.find('p2', 'characters', V.c3), g.find('p2', 'characters', V.c4)].filter(
      (i) => !canAttackAny(g, i),
    );
    expect(barred).toHaveLength(1);
  });

  it('it lasts only this turn: on the opponent’s next turn the Character attacks again', () => {
    const g = fired();
    const a = g.find('p2', 'characters', V.c3);
    choose(g, [a]);
    endTurnFor(g);
    expect(g.decider).toBe('p1');
    endTurnFor(g);
    expect(g.decider).toBe('p2');
    expect(canAttackAny(g, a)).toBe(true);
  });

  it('[Trigger] declined: Bege goes to hand and nobody is barred', () => {
    const g = triggerHit({ life: LIFE }, { characters: [V.c3] });
    skipTrigger(g);
    expect(hand(g)).toEqual([BEGE]);
    expect(canAttackAny(g, g.find('p2', 'characters', V.c3))).toBe(true);
  });

  it('as a hand card, Bege is a Counter +2000 Character: it saves the Leader from a 5000 hit', () => {
    const g = theirs({ hand: [BEGE], life: [V.gordon, V.gordon, V.gordon] });
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, g.find('p1', 'hand', BEGE))).toBe(true);
    useCounter(g, g.find('p1', 'hand', BEGE), g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(3);
  });

  it('a Bege played from hand has no [On Play]: nothing is asked', () => {
    const g = mine({ hand: [BEGE] }, { characters: [V.c3] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', BEGE) });
    while (kind(g) === 'choose') act(g, { type: 'done' });
    expect(canAttackAny(g, g.find('p1', 'characters', BEGE))).toBe(false); // summoning sick
    expect(kind(g)).toBe('main');
  });
});
