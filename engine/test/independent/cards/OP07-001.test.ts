/**
 * OP07-001 Monkey.D.Dragon (Leader, Red, 5000, 5 Life, Revolutionary Army).
 *
 * Card text (cards/data):
 *   "[Activate: Main] [Once Per Turn] Give up to 2 total of your currently given DON!! cards to 1 of
 *    your Characters."
 *
 * Rulings: Q1 (2 given DON!! cannot be split 1 each to 2 Characters: one target only), Q2 (2 DON!!
 * already on a Character cannot be given to it again), Q3 (1 DON!! each from 2 Characters can go to
 * 1 other Character).
 */
import { describe, expect, it } from 'vitest';
import { type InstanceId, type PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  abilities,
  activate,
  canFinish,
  choices,
  decider,
  donOf,
  kind,
  myTurn,
  outcomes,
  RED,
  VAN,
  canActivate,
} from './kit.ts';
import { LEAD, side } from './helpers-op07-ind-g1.ts';
import type { TestGame } from '../../fixtures/index.ts';

const DRAGON = 'OP07-001';

function game(chars: NonNullable<PlayerSpec['characters']>, active = 3) {
  return myTurn(
    side(DRAGON, RED, { characters: chars, costArea: { active, rested: 0 } }),
    side(LEAD.luffy, RED),
  );
}

/** Activate, choose `dest`, then take DON!! from each of `sources` the engine offers. */
function run(g: TestGame, dest: InstanceId, sources: InstanceId[]) {
  activate(g, g.leader('p1'));
  const want = [...sources];
  for (let i = 0; i < 12 && decider(g) === 'p1' && kind(g) === 'choose'; i++) {
    const offered = choices(g);
    if (i === 0 && offered.includes(dest)) {
      act(g, { type: 'pick', choice: dest });
      continue;
    }
    const next = want.find((w) => offered.includes(w));
    if (next) {
      want.splice(want.indexOf(next), 1);
      act(g, { type: 'pick', choice: next });
    } else if (canFinish(g)) act(g, { type: 'done' });
    else break;
  }
}

const dons = (g: TestGame) => g.zone('p1', 'characters').map((c) => c.don);

describe('OP07-001 Monkey.D.Dragon: [Activate: Main] [Once Per Turn] move up to 2 given DON!! to 1 Character', () => {
  it('happy path: 2 DON!! given to Marco move to Hajrudin', () => {
    const g = game([{ card: VAN.marco, don: 2 }, VAN.hajrudin]);
    const marco = g.find('p1', 'characters', VAN.marco);
    const haj = g.find('p1', 'characters', VAN.hajrudin);
    run(g, haj, [marco, marco]);
    expect(g.card(haj).don).toBe(2);
    expect(g.card(marco).don).toBe(0);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });

  it('Q3: 1 DON!! each from 2 Characters can be given to 1 other Character', () => {
    const g = game([{ card: VAN.marco, don: 1 }, { card: VAN.sai, don: 1 }, VAN.hajrudin]);
    const marco = g.find('p1', 'characters', VAN.marco);
    const sai = g.find('p1', 'characters', VAN.sai);
    const haj = g.find('p1', 'characters', VAN.hajrudin);
    run(g, haj, [marco, sai]);
    expect(g.card(haj).don).toBe(2);
    expect(g.card(marco).don).toBe(0);
    expect(g.card(sai).don).toBe(0);
  });

  it('"up to 2 total": from a Character with 3 DON!! only 2 move', () => {
    const g = game([{ card: VAN.marco, don: 3 }, VAN.hajrudin], 0);
    const marco = g.find('p1', 'characters', VAN.marco);
    const haj = g.find('p1', 'characters', VAN.hajrudin);
    run(g, haj, [marco, marco]);
    expect(g.card(haj).don).toBe(2);
    expect(g.card(marco).don).toBe(1);
  });

  it('Q1: the DON!! cannot be split 1 each to 2 Characters (every end state has one recipient)', () => {
    const g = game([{ card: VAN.marco, don: 2 }, VAN.sai, VAN.hajrudin]);
    activate(g, g.leader('p1'));
    const ends = outcomes(g, 'p1', (x) => JSON.stringify(dons(x)));
    for (const e of ends) {
      const [marco, sai, haj] = JSON.parse(e) as number[];
      // Marco gave some away; at most one of Sai and Hajrudin received any; never more than 2 moved.
      expect(sai! > 0 && haj! > 0).toBe(false);
      expect(2 - marco!).toBeLessThanOrEqual(2);
      expect(sai! + haj!).toBe(2 - marco!);
    }
  });

  it('Q2: a Character with 2 DON!! given cannot be given them again (still 2, not 4)', () => {
    const g = game([{ card: VAN.marco, don: 2 }]);
    const marco = g.find('p1', 'characters', VAN.marco);
    if (canActivate(g, g.leader('p1'))) run(g, marco, [marco]);
    expect(g.card(marco).don).toBe(2);
  });

  it('[Once Per Turn]: after one use the activation is gone', () => {
    const g = game([{ card: VAN.marco, don: 2 }, VAN.hajrudin]);
    const marco = g.find('p1', 'characters', VAN.marco);
    const haj = g.find('p1', 'characters', VAN.hajrudin);
    run(g, haj, [marco, marco]);
    expect(g.card(haj).don).toBe(2);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('it moves DON!! already given; it never takes DON!! from the cost area', () => {
    const g = game([VAN.marco, VAN.hajrudin]);
    const haj = g.find('p1', 'characters', VAN.hajrudin);
    if (canActivate(g, g.leader('p1'))) run(g, haj, []);
    expect(g.card(haj).don).toBe(0);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3 });
  });

  it('"up to 2": moving only 1 DON!! is allowed', () => {
    const g = game([{ card: VAN.marco, don: 2 }, VAN.hajrudin]);
    const marco = g.find('p1', 'characters', VAN.marco);
    const haj = g.find('p1', 'characters', VAN.hajrudin);
    run(g, haj, [marco]);
    expect(g.card(haj).don).toBe(1);
    expect(g.card(marco).don).toBe(1);
  });

  it('"your currently given DON!! cards": DON!! given to my Leader can be moved to a Character too', () => {
    const g = myTurn(
      {
        ...side(DRAGON, RED, { characters: [VAN.hajrudin], costArea: { active: 2, rested: 0 } }),
        leader: { card: DRAGON, don: 1 },
      },
      side(LEAD.luffy, RED),
    );
    const haj = g.find('p1', 'characters', VAN.hajrudin);
    run(g, haj, [g.leader('p1')]);
    expect(g.card(haj).don).toBe(1);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('the Leader is not a destination: only Characters are offered as the target', () => {
    const g = game([{ card: VAN.marco, don: 2 }, VAN.hajrudin]);
    activate(g, g.leader('p1'));
    expect(choices(g)).not.toContain(g.leader('p1'));
  });
});
