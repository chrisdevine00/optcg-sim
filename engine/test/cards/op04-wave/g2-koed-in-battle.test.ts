/**
 * OP-04 wave, G2: "When this Character battles and K.O.'s your opponent's Character" (OP04-086
 * Chinjao). `koed` with `inBattleWith: 'self'` (and `owner: 'opponent'`) matches only a battle
 * K.O. whose attacker is the watcher. Planted on vanilla cards; each test but the controls fails
 * with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../../src/testing.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const watcher = (extra: object = { inBattleWith: 'self' }) =>
  ({
    id: 'w',
    kind: 'auto',
    when: [{ event: 'koed', filter: { category: ['Character'] }, owner: 'opponent', ...extra }],
    effect: [{ do: { draw: 1 } }],
  }) as unknown as Ability;

const mk = () => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [V.c7, V.c6] },
    { leader: PLAIN_BLUE, characters: [{ card: V.c1, rested: true }, V.c2] },
  );
  g.state = withAbilities(g.state, V.c7, [watcher()]);
  return g;
};
type G = ReturnType<typeof mk>;
const hand = (g: G) => g.zone('p1', 'hand').length;
const attack = (g: G, attacker: string) => {
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', attacker),
    target: g.find('p2', 'characters', V.c1),
  });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
};

describe('G2 "when this Character battles and K.O.\'s your opponent\'s Character"', () => {
  it("validates; refuses inBattleWith without owner 'opponent', or another value", () => {
    expectValid([watcher()]);
    expect(
      errorsOf({
        ...watcher(),
        when: [{ event: 'koed', filter: { category: ['Character'] }, inBattleWith: 'self' }],
      }),
    ).not.toEqual([]);
    expect(errorsOf(watcher({ inBattleWith: 'other' }))).not.toEqual([]);
    expect(
      errorsOf({ ...watcher(), when: [{ event: 'drawn', owner: 'you', inBattleWith: 'self' }] }),
    ).not.toEqual([]);
  });

  it('the watcher attacks a Character and wins: it fires', () => {
    const g = mk();
    attack(g, V.c7);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(hand(g)).toBe(1);
  });

  it('another of your Characters wins the battle: it does not fire', () => {
    const g = mk();
    attack(g, V.c6);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(hand(g)).toBe(0);
  });

  it("a Character K.O.'d by an effect does not fire it", () => {
    const g = mk();
    g.state = applyOp(g.state, {
      op: 'ko',
      card: g.find('p2', 'characters', V.c1),
      by: 'p1',
    }).state;
    expect(hand(g)).toBe(0);
  });

  it('without inBattleWith both K.O.s fire it (control)', () => {
    const g = mk();
    g.state = withAbilities(g.state, V.c7, [watcher({})]);
    attack(g, V.c6);
    expect(hand(g)).toBe(1);
  });
});
