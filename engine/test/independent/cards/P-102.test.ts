/**
 * P-102 Nami (Green Character, cost 4, 4000, Counter +2000, {Straw Hat Crew}/{Egghead}).
 * "[On Play] If your Leader has the {Straw Hat Crew} type, set up to 2 of your DON!! cards as active."
 */
import { describe, expect, it } from 'vitest';
import {
  chars,
  donOf,
  kind,
  LD,
  optionChoices,
  pickCount,
  playFromHand,
  pos,
} from './helpers-prest-ind-g2.ts';

const U = 'P-102';
/** After paying cost 4 from 4 active DON!!: 0 active, 10 rested. */
const ALL_RESTED = { active: 4, rested: 6 };

function played(leader: string, costArea = ALL_RESTED) {
  const g = pos({ leader, hand: [U], costArea });
  playFromHand(g, U);
  return g;
}

describe('P-102 Nami', () => {
  it('{Straw Hat Crew} Leader: the engine asks how many (up to 2)', () => {
    const g = played(LD.luffy);
    expect(kind(g)).toBe('choose');
    expect(optionChoices(g).sort()).toEqual(['0', '1', '2']);
  });

  it('sets 2 rested DON!! as active', () => {
    const g = played(LD.luffy);
    pickCount(g, 2);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 8 });
  });

  it('"up to 2": setting 1 sets only 1', () => {
    const g = played(LD.luffy);
    pickCount(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 9 });
  });

  it('"up to 2": setting none leaves every DON!! rested', () => {
    const g = played(LD.luffy);
    pickCount(g, 0);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 10 });
  });

  it('other multicolor {Straw Hat Crew} Leader (OP11-041 Nami) also counts', () => {
    const g = played(LD.nami);
    pickCount(g, 2);
    expect(donOf(g, 'p1').active).toBe(2);
  });

  it('Leader without the {Straw Hat Crew} type: no DON!! is set active', () => {
    const g = played(LD.kaido);
    expect(kind(g)).toBe('main');
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 10 });
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('the Leader type is what counts: a {Straw Hat Crew} Character of mine does not satisfy it', () => {
    const g = pos({ leader: LD.kaido, hand: [U], characters: ['P-015'], costArea: ALL_RESTED });
    playFromHand(g, U);
    expect(donOf(g, 'p1').active).toBe(0);
  });

  it('with the other DON!! already active, "set as active" changes only the rested ones', () => {
    const g = played(LD.luffy, { active: 9, rested: 1 });
    // cost 4 from 9 active: 5 active, 5 rested
    pickCount(g, 2);
    expect(donOf(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
  });

  it('DON!! given to cards stay given: only cost-area DON!! are set active', () => {
    const g = pos({
      leader: { card: LD.luffy, don: 2 },
      hand: [U],
      costArea: { active: 4, rested: 4 },
    });
    playFromHand(g, U);
    pickCount(g, 2);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 6, given: 2 });
  });
});
