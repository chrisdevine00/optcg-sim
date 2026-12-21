/**
 * P-142 Merry Go (Red Stage, cost 1, {Straw Hat Crew}).
 * "If your {Straw Hat Crew} type Character with 8000 base power or less would be K.O.'d, you may
 *  trash this Stage instead."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  attack,
  chars,
  choose,
  decision,
  decline,
  kind,
  LD,
  passBlock,
  playFromHand,
  pos,
  trash,
  VN,
  X,
} from './helpers-prest-ind-g2.ts';

const M = 'P-142';
/** P-015 Sunny-Kun: {FILM}/{Straw Hat Crew}, 3000 base. P-140 Luffy: {Straw Hat Crew}, 8000 base. P-080 Luffy: {Straw Hat Crew}, 9000 base. */
const SHC3 = 'P-015';
const SHC8 = 'P-140';
const SHC9 = 'P-080';

/** p2's 12000 power Character attacks p1's rested `card`; stops at the first decision after the counter step. */
function attacked(card: string, p1: Record<string, unknown> = {}) {
  const g = pos(
    { characters: [{ card, rested: true }], stage: M, ...p1 },
    { characters: [VN.c10] },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', VN.c10), at(g, 'p1', 'characters', card));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('P-142 Merry Go', () => {
  it('a {Straw Hat Crew} Character that would be K.O.d in battle: I am asked (it is a "may")', () => {
    const g = attacked(SHC3);
    expect(decision(g)?.kind).toBe('optional');
    expect(decision(g)?.player).toBe('p1');
  });

  it('accepting trashes the Stage and the Character stays on the field', () => {
    const g = attacked(SHC3);
    accept(g);
    expect(chars(g, 'p1')).toEqual([SHC3]);
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(trash(g, 'p1')).toEqual([M]);
  });

  it('declining: the Character is K.O.d and the Stage stays', () => {
    const g = attacked(SHC3);
    decline(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([SHC3]);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([M]);
  });

  it('boundary: 8000 base power is protected', () => {
    const g = attacked(SHC8);
    expect(decision(g)?.kind).toBe('optional');
    accept(g);
    expect(chars(g, 'p1')).toEqual([SHC8]);
  });

  it('9000 base power is not protected: no question, the Character is K.O.d', () => {
    const g = attacked(SHC9);
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([M]);
  });

  it('a Character without the {Straw Hat Crew} type is not protected', () => {
    const g = attacked(VN.c3);
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([M]);
  });

  it("an opponent's effect K.O. is replaced as well", () => {
    const g = pos(
      { characters: [{ card: SHC3, rested: true }], stage: M },
      { leader: LD.kid, hand: [X.ko] },
      'p2',
    );
    playFromHand(g, X.ko);
    choose(g, [at(g, 'p1', 'characters', SHC3)]);
    expect(decision(g)?.kind).toBe('optional');
    accept(g);
    expect(chars(g, 'p1')).toEqual([SHC3]);
    expect(trash(g, 'p1')).toEqual([M]);
  });

  it("without a Merry Go on my field there is no question (the opponent's Merry Go does not protect me)", () => {
    const g = pos(
      { characters: [{ card: SHC3, rested: true }] },
      { characters: [VN.c10], stage: M },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c10), at(g, 'p1', 'characters', SHC3));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.zone('p2', 'stage').map((c) => c.card)).toEqual([M]);
  });

  it('one Merry Go saves one Character: a second K.O. later is not replaced', () => {
    const g = pos(
      {
        characters: [
          { card: SHC3, rested: true },
          { card: SHC3, rested: true },
        ],
        stage: M,
      },
      { leader: LD.kid, hand: [X.ko, X.ko] },
      'p2',
    );
    playFromHand(g, X.ko);
    choose(g, [at(g, 'p1', 'characters', SHC3, 0)]);
    accept(g);
    expect(chars(g, 'p1')).toEqual([SHC3, SHC3]);
    playFromHand(g, X.ko);
    choose(g, [at(g, 'p1', 'characters', SHC3, 0)]);
    expect(chars(g, 'p1')).toEqual([SHC3]);
  });
});
