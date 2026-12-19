/**
 * OP04-119 Donquixote Rosinante (Green Character, cost 8, 8000, no Counter, <Special>,
 * {Donquixote Pirates}/{Navy}).
 * "[Opponent's Turn] If this Character is rested, your active Characters with a base cost of 5
 * cannot be K.O.'d by effects."
 * "[On Play] You may rest this Character: Play up to 1 green Character card with a cost of 5 from
 * your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  choose,
  chooseNone,
  decline,
  decision,
  isRested,
  kind,
  offeredIds,
  playFromHand,
  pos,
  rested,
  S,
} from './helpers-op04-ind-g2.ts';

const R = 'OP04-119';
const FRANKY = 'OP02-039'; // Green, cost 5, 7000, vanilla
const HATCHAN = 'OP03-033'; // Green, cost 4, 4000, vanilla
const KURO = 'OP04-023'; // Green, cost 6, 8000
const PISTOL = 'OP18-115'; // Event, cost 4: [Main] K.O. up to 1 of your opponent's Characters with a cost of 5 or less.

/** p2's turn: p2 plays Ten Finger Pistol aiming at p1's Characters. */
function pistol(p1: object) {
  const g = pos(p1, { hand: [PISTOL] }, 'p2');
  playFromHand(g, PISTOL);
  return g;
}

describe('OP04-119 Donquixote Rosinante', () => {
  it('[On Play]: resting Rosinante plays a green cost-5 Character from hand', () => {
    const g = pos({ hand: [R, FRANKY] }, {});
    playFromHand(g, R);
    expect(kind(g)).toBe('optional');
    accept(g);
    choose(g, [at(g, 'p1', 'hand', FRANKY)]);
    expect(isRested(g, at(g, 'p1', 'characters', R))).toBe(true);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([FRANKY, R].sort());
  });

  it('[On Play] "You may": declining keeps Rosinante active and plays nothing', () => {
    const g = pos({ hand: [R, FRANKY] }, {});
    playFromHand(g, R);
    decline(g);
    expect(isRested(g, at(g, 'p1', 'characters', R))).toBe(false);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([FRANKY]);
  });

  it('only GREEN cost-5 Characters are offered (red cost 5, green cost 4 and green cost 6 are not)', () => {
    const g = pos({ hand: [R, FRANKY, S.c5, HATCHAN, KURO] }, {});
    playFromHand(g, R);
    accept(g);
    expect(offeredIds(g)).toEqual([FRANKY]);
  });

  it('"up to 1": may play nothing; Rosinante stays rested (the cost was paid)', () => {
    const g = pos({ hand: [R, FRANKY] }, {});
    playFromHand(g, R);
    accept(g);
    chooseNone(g);
    expect(isRested(g, at(g, 'p1', 'characters', R))).toBe(true);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('plays only 1 of two green cost-5 Characters, and for free (no DON!! paid)', () => {
    const g = pos({ hand: [R, FRANKY, FRANKY] }, {});
    playFromHand(g, R);
    const before = g.zone('p1', 'hand').length;
    accept(g);
    choose(g, [at(g, 'p1', 'hand', FRANKY)]);
    expect(g.zone('p1', 'hand')).toHaveLength(before - 1);
    expect(decision(g)?.kind).toBe('main');
  });

  it('[Opponent\u2019s Turn] while rested: an active base-cost-5 Character is not K.O.\u2019d by the effect (a cost-4 one is)', () => {
    const g = pistol({ characters: [rested(R), S.c5, S.c4] });
    expect(kind(g)).toBe('choose');
    if (offeredIds(g).includes(S.c5)) choose(g, [at(g, 'p1', 'characters', S.c5)]);
    else chooseNone(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(S.c5);
    const g2 = pistol({ characters: [rested(R), S.c5, S.c4] });
    choose(g2, [at(g2, 'p1', 'characters', S.c4)]);
    expect(
      g2
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([R, S.c5].sort());
  });

  it('while rested it does not protect a RESTED base-cost-5 Character or a cost-4 one', () => {
    const g = pistol({ characters: [rested(R), rested(S.c5), S.c4] });
    expect(offeredIds(g)).toEqual([S.c4, S.c5].sort());
  });

  it('when Rosinante is active there is no protection', () => {
    const g = pistol({ characters: [R, S.c5] });
    expect(offeredIds(g)).toEqual([S.c5]);
    choose(g, [at(g, 'p1', 'characters', S.c5)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([R]);
  });

  it('protects every active base-cost-5 Character, not just one', () => {
    const g = pistol({ characters: [rested(R), S.c5, FRANKY] });
    const offered = offeredIds(g);
    const pick = [S.c5, FRANKY].find((c) => offered.includes(c));
    if (pick) choose(g, [at(g, 'p1', 'characters', pick)]);
    else chooseNone(g);
    expect(g.zone('p1', 'characters')).toHaveLength(3);
  });
});
