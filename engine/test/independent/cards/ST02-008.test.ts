/**
 * ST02-008 Scratchmen Apoo (Green Character, cost 2, 3000, Counter +2000, {On-Air Pirates}/{Supernovas}).
 * "[DON!! x1] [When Attacking] Rest up to 1 of your opponent's DON!! cards."
 * Official Q&A: only an active DON!! card in the opponent's cost area; not rested, not given.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  choose,
  chooseNone,
  decision,
  don,
  donChoices,
  endBattle,
  hitLeader,
  kind,
  payDon,
  pos,
} from './helpers-st0109-ind-g1.ts';
import type { TestGame } from './helpers-st0109-ind-g1.ts';
import { act } from './helpers-st0109-ind-g1.ts';

const A = 'ST02-008';

const apoo = (d: number, opp: Record<string, unknown> = {}) =>
  pos(
    { characters: [{ card: A, don: d }], costArea: { active: 10 - d, rested: 0 } },
    { costArea: { active: 6, rested: 0 }, ...opp },
  );

/** Resolve the DON!! choice, however the engine encodes it: a pick of a DON!! class or auto. */
function restOne(g: TestGame): void {
  if (kind(g) !== 'choose') return;
  if (donChoices(g).length) payDon(g, 1, 'costActive');
  else act(g, { type: 'done' });
}

describe('ST02-008 Scratchmen Apoo', () => {
  it("with 1 DON!!: attacking rests 1 of the opponent's active DON!!", () => {
    const g = apoo(1);
    hitLeader(g, at(g, 'p1', 'characters', A));
    restOne(g);
    expect(don(g, 'p2')).toMatchObject({ active: 5, rested: 1 });
  });

  it('"up to 1": only one DON!! is rested even with 2 DON!! given to Apoo', () => {
    const g = apoo(2);
    hitLeader(g, at(g, 'p1', 'characters', A));
    restOne(g);
    expect(don(g, 'p2')).toMatchObject({ active: 5, rested: 1 });
  });

  it('with no DON!! given there is no effect', () => {
    const g = apoo(0);
    hitLeader(g, at(g, 'p1', 'characters', A));
    expect(kind(g)).not.toBe('choose');
    expect(don(g, 'p2')).toMatchObject({ active: 6, rested: 0 });
  });

  it('"up to": may rest none', () => {
    const g = apoo(1);
    hitLeader(g, at(g, 'p1', 'characters', A));
    if (kind(g) === 'choose') {
      if (donChoices(g).length === 0 || g.legal().some((a) => a.type === 'done')) {
        act(g, { type: 'done' });
      }
    }
    expect(don(g, 'p2')).toMatchObject({ active: 6, rested: 0 });
  });

  it('Q&A: an already rested DON!! cannot be chosen (nothing to rest if all are rested)', () => {
    const g = apoo(1, { costArea: { active: 0, rested: 6 } });
    hitLeader(g, at(g, 'p1', 'characters', A));
    expect(don(g, 'p2')).toMatchObject({ active: 0, rested: 6 });
    expect(donChoices(g).filter((c) => c.from === 'costActive')).toEqual([]);
  });

  it("Q&A: a DON!! card given to an opponent's Character cannot be rested", () => {
    const g = apoo(1, {
      characters: [{ card: 'P-015', don: 2 }],
      costArea: { active: 0, rested: 0 },
    });
    hitLeader(g, at(g, 'p1', 'characters', A));
    expect(don(g, 'p2')).toMatchObject({ active: 0, rested: 0, given: 2 });
    expect(donChoices(g).filter((c) => c.from === 'given')).toEqual([]);
  });

  it("only the opponent's DON!! is affected, not mine", () => {
    const g = apoo(1);
    hitLeader(g, at(g, 'p1', 'characters', A));
    restOne(g);
    expect(don(g, 'p1')).toMatchObject({ active: 9, rested: 0, given: 1 });
  });

  it('the attack then continues normally (Block Step for the opponent)', () => {
    const g = apoo(1);
    hitLeader(g, at(g, 'p1', 'characters', A));
    restOne(g);
    expect(decision(g)?.player).toBe('p2');
    expect(kind(g)).toBe('block');
  });

  it('with mixed active and rested DON!!, a rested one is never re-rested: 4 active -> 3 active, 2 rested -> 3 rested', () => {
    const g = apoo(1, { costArea: { active: 4, rested: 2 } });
    hitLeader(g, at(g, 'p1', 'characters', A));
    restOne(g);
    expect(don(g, 'p2')).toMatchObject({ active: 3, rested: 3 });
    endBattle(g);
    expect(atMain(g, 'p1')).toBe(true);
    void choose;
    void chooseNone;
  });
});
