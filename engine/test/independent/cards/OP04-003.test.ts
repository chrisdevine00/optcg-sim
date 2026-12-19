/**
 * OP04-003 Usopp (Character, Red, cost 4, 5000, {Alabasta}/{Straw Hat Crew}).
 * "[On K.O.] K.O. up to 1 of your opponent's Characters with 5000 base power or less."
 * Q&A (QA-OP04): "base power" is the power value written on the card.
 * Usopp is rested here so p2 can attack it; p2's Characters are the targets.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { lightning } from './op18/kit-c.ts';
import {
  attack,
  board,
  choose,
  choices,
  chooseNone,
  endBattleP1,
  kind,
  placed,
  rested,
  SC,
  side,
  theirTurn,
  trash,
} from './helpers-op04-ind-g1.ts';

const USOPP = 'OP04-003';

/** p2's turn: p2's `attacker` (first of p2's Characters) K.O.s the rested Usopp. */
function game(p2chars: PlayerSpec['characters'], p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(SC.luffy, SC.mohji, { characters: [rested(USOPP)], ...p1 }),
    side(SC.luffy, SC.mohji, { characters: p2chars }),
  );
  attack(g, g.find('p2', 'characters', SC.c3), g.find('p1', 'characters', USOPP));
  endBattleP1(g);
  return g;
}

describe('OP04-003 Usopp: [On K.O.] K.O. up to 1 opposing Character with 5000 base power or less', () => {
  it('Usopp is K.O.’d in battle and offers Characters with 5000 base power or less only', () => {
    const g = game([SC.c3, SC.c2, SC.c4, SC.c5]); // 5000 attacker, 4000, 6000, 7000
    expect(board(g, 'p1')).toEqual([]);
    expect(kind(g)).toBe('choose');
    const offered = choices(g)
      .map((i) => g.card(i).card)
      .sort();
    expect(offered).toEqual([SC.c2, SC.c3].sort());
    chooseNone(g);
  });

  it('boundary: a Character with exactly 5000 power is a legal target and is K.O.’d', () => {
    const g = game([SC.c3, SC.c3]);
    choose(g, [g.find('p2', 'characters', SC.c3, 1)]);
    expect(trash(g, 'p2')).toEqual([SC.c3]);
    expect(board(g, 'p2')).toEqual([SC.c3]);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = game([SC.c3, SC.c2]);
    chooseNone(g);
    expect(board(g, 'p2')).toHaveLength(2);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('only one Character is K.O.’d even if several qualify', () => {
    const g = game([SC.c3, SC.c2, SC.c1]);
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(board(g, 'p2')).toHaveLength(2);
    expect(kind(g)).toBe('main');
  });

  it('Q&A "base power": a 4000-base Character with 2 DON!! given (6000 now) is still a legal target', () => {
    const g = game([SC.c3, placed(SC.c2, { don: 2 })]);
    expect(choices(g).map((i) => g.card(i).card)).toContain(SC.c2);
    chooseNone(g);
  });

  it('Q&A "base power": a 6000-base Character is not a target', () => {
    const g = game([SC.c3, SC.c4]);
    expect(choices(g).map((i) => g.card(i).card)).not.toContain(SC.c4);
    chooseNone(g);
  });

  it('nothing qualifies (the only other Characters are above 5000): no choice is asked', () => {
    // the 5000 attacker is itself a legal target, so use a 7000 attacker that kills Usopp
    const g = theirTurn(
      side(SC.luffy, SC.mohji, { characters: [rested(USOPP)] }),
      side(SC.luffy, SC.mohji, { characters: [SC.c5, SC.c6] }),
    );
    attack(g, g.find('p2', 'characters', SC.c5), g.find('p1', 'characters', USOPP));
    endBattleP1(g);
    expect(board(g, 'p1')).toEqual([]);
    expect(kind(g)).toBe('main');
    expect(board(g, 'p2')).toHaveLength(2);
  });

  it('my own Characters are not offered (it says "your opponent’s")', () => {
    const g = game([SC.c3], { characters: [rested(USOPP), SC.c1] });
    // p1's Sunny-Kun (3000) is not an option; p2's attacker (5000) is.
    expect(choices(g).map((i) => g.card(i).owner)).toEqual(['p2']);
    chooseNone(g);
  });

  it('it also triggers when Usopp is K.O.’d by an opponent’s effect (Gum-Gum Lightning)', () => {
    const g = theirTurn(
      side(SC.luffy, SC.mohji, { characters: [USOPP] }),
      side(SC.kaido, SC.mohji, {
        hand: ['OP09-077'],
        characters: [SC.c1],
        costArea: { active: 10, rested: 0 },
      }),
    );
    lightning(g, g.find('p1', 'characters', USOPP));
    expect(board(g, 'p1')).toEqual([]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(board(g, 'p2')).toEqual([]);
  });

  it('Usopp that survives (not K.O.’d) triggers nothing', () => {
    const g = theirTurn(
      side(SC.luffy, SC.mohji, { characters: [rested(USOPP)] }),
      side(SC.luffy, SC.mohji, { characters: [SC.p0, SC.c2] }),
    );
    attack(g, g.find('p2', 'characters', SC.p0), g.find('p1', 'characters', USOPP));
    endBattleP1(g);
    expect(board(g, 'p1')).toEqual([USOPP]);
    expect(kind(g)).toBe('main');
  });
});
