/**
 * OP01-075 Pacifista (Blue Character, cost 4, 5000, no Counter, {Biological Weapon}/{Navy}).
 * Card text: "Under the rules of this game, you may have any number of this card in your deck.
 * [Blocker]"
 * Q&A: the card does not allow a deck of 51 or more cards.
 */
import { deckIssues, type CardLookup } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import { cards } from '../../fixtures/index.ts';
import {
  act,
  at,
  attack,
  C4,
  chars,
  endBattle,
  playFromHand,
  pos,
  restedDon,
  VN,
} from './helpers-op01-ind-g4.ts';

const U = C4.pacifista;
const lookup: CardLookup = cards();

/** A 50-card main deck: `n` Pacifista, the rest Blue Characters (4 copies at most each). */
function deckWith(n: number): string[] {
  const fillers = [
    'OP02-060',
    'OP01-076',
    'OP01-066',
    'OP01-065',
    'ST03-002',
    'OP02-055',
    'OP01-072',
    'OP01-071',
  ];
  const main: string[] = Array.from({ length: n }, () => U);
  for (let i = 0; main.length < 50; i++) main.push(fillers[Math.floor(i / 4)]!);
  return main;
}
const codes = (main: string[]) =>
  deckIssues({ leader: 'ST03-001', main }, lookup, 'free').map((i) => i.code);

describe('OP01-075 Pacifista', () => {
  it('a deck may hold more than 4 copies: 8 copies raise no copy-limit issue', () => {
    expect(codes(deckWith(8))).not.toContain('copies');
  });

  it('a deck of 50 Pacifista is not rejected for copies either', () => {
    expect(codes(Array.from({ length: 50 }, () => U))).not.toContain('copies');
  });

  it('(Q&A) it does not lift the 50-card limit: 51 cards is still a deck-size issue', () => {
    const main = [...deckWith(8), VN.mohji];
    expect(main).toHaveLength(51);
    expect(codes(main).length).toBeGreaterThan(0);
  });

  it('another card still obeys the 4-copy limit', () => {
    const main = [...deckWith(2)];
    main.splice(0, 2, 'OP02-060', 'OP02-060');
    const issues = deckIssues(
      {
        leader: 'ST03-001',
        main: [
          ...Array.from({ length: 5 }, () => 'OP02-060'),
          ...Array.from({ length: 45 }, () => U),
        ],
      },
      lookup,
      'free',
    );
    expect(issues.map((i) => i.code)).toContain('copies');
  });

  it('plays for its cost of 4 with no [On Play] prompt', () => {
    const g = pos({ hand: [U] });
    playFromHand(g, U);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(restedDon(g, 'p1')).toBe(4);
  });

  it('[Blocker]: blocks an attack on the Leader and takes the hit (5000 vs a 4000 attacker, it survives)', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c2] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c2), g.leader('p1'));
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
    endBattle(g);
    expect(g.life('p1')).toBe(3);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('[Blocker]: loses to a 6000 attacker and is K.O.’d (5000 power)', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(3);
  });

  it('has no Counter value: it cannot be used as a Counter from the hand', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    expect(g.legal().some((a) => a.type === 'counter' && a.card === at(g, 'p1', 'hand', U))).toBe(
      false,
    );
  });
});
