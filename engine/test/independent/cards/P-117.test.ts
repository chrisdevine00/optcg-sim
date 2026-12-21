/**
 * P-117 Nami (Leader, Blue, 5000, 5 Life, {East Blue}).
 * "Under the rules of this game, you can only include "East Blue" type cards in your deck and when
 * your deck is reduced to 0, you win the game instead of losing.
 * [DON!! x1] When this Leader's attack deals damage to your opponent's Life, you may trash 1 card
 * from the top of your deck."
 */
import { deckIssues, queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import { cards } from '../../fixtures/index.ts';
import {
  accept,
  act,
  at,
  atMain,
  decline,
  deck,
  finish,
  kind,
  pos,
  swingNoDefence,
  times,
  trash,
  VN,
} from './helpers-prest-ind-g1.ts';

const N = 'P-117';
const EB = 'OP03-030'; // Nami: Green, cost 2, {Arlong Pirates}/{East Blue}
const NOT_EB = 'ST05-007'; // Gordon: {FILM}

function game(don: number, o: { deck?: string[]; life?: number } = {}) {
  return pos(
    {
      leader: { card: N, don },
      deck: o.deck ?? [VN.c1, VN.c2, ...times(8, VN.gordon)],
      costArea: { active: 10 - don, rested: 0 },
    },
    { life: times(o.life ?? 3, VN.mohji) },
  );
}

describe('P-117 Nami', () => {
  it('[DON!! x1] a damaging Leader attack offers "you may trash 1 from the top of the deck"; yes trashes exactly the top card', () => {
    const g = game(1);
    swingNoDefence(g, g.leader('p1'));
    expect(kind(g)).toBe('optional');
    accept(g);
    finish(g);
    expect(trash(g)).toEqual([VN.c1]);
    expect(deck(g)).toHaveLength(9);
    expect(deck(g)[0]).toBe(VN.c2);
    expect(g.life('p2')).toBe(2);
  });

  it('"you may": declining trashes nothing', () => {
    const g = game(1);
    swingNoDefence(g, g.leader('p1'));
    decline(g);
    finish(g);
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
    expect(atMain(g)).toBe(true);
  });

  it('without a DON!! card given, the attack does not offer the effect', () => {
    const g = game(0);
    swingNoDefence(g, g.leader('p1'));
    expect(kind(g)).not.toBe('optional');
    expect(g.life('p2')).toBe(2);
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
  });

  it('a blocked attack deals no damage to Life: no effect', () => {
    const g = pos(
      { leader: { card: N, don: 1 }, costArea: { active: 9, rested: 0 } },
      { characters: ['OP09-054'] },
    );
    act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    act(g, { type: 'block', blocker: at(g, 'p2', 'characters', 'OP09-054') });
    for (let i = 0; i < 5 && kind(g) === 'counter'; i++) act(g, { type: 'endCounter' });
    expect(kind(g)).not.toBe('optional');
    expect(trash(g)).toEqual([]);
    expect(g.life('p2')).toBe(3);
  });

  it('the effect only fires for this Leader attacking, not for a Character that deals damage', () => {
    const g = pos(
      {
        leader: { card: N, don: 1 },
        characters: [VN.c3],
        costArea: { active: 9, rested: 0 },
      },
      {},
    );
    swingNoDefence(g, at(g, 'p1', 'characters', VN.c3));
    expect(kind(g)).not.toBe('optional');
    expect(trash(g)).toEqual([]);
  });

  it('deck rule: when the deck is reduced to 0 by this effect, the controller wins', () => {
    const g = game(1, { deck: [VN.c1] });
    swingNoDefence(g, g.leader('p1'));
    accept(g);
    expect(deck(g)).toHaveLength(0);
    expect(queries.result(g.state)).toEqual(expect.objectContaining({ winner: 'p1' }));
  });

  it('deck rule: with a deck left after the trash the game goes on', () => {
    const g = game(1, { deck: [VN.c1, VN.c2] });
    swingNoDefence(g, g.leader('p1'));
    accept(g);
    expect(queries.result(g.state)).toBeNull();
  });

  it('deck construction: only {East Blue} cards are allowed under this Leader', () => {
    const lookup = cards();
    const ok = times(50, EB);
    const bad = [...times(49, EB), NOT_EB];
    const codes = (leader: string, main: string[]) =>
      deckIssues({ leader, main }, lookup, 'free').map((i) => i.code);
    expect(codes(N, ok)).not.toContain('deckRestriction');
    expect(codes(N, bad)).toContain('deckRestriction');
    expect(codes('ST01-001', bad)).not.toContain('deckRestriction');
  });
});
