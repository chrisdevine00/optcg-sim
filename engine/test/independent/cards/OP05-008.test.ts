/**
 * OP05-008 Chaka (Character, Red, cost 5, 6000, Counter +1000, Alabasta).
 *
 * Card text: "[DON!! x1][Activate:Main][Once Per Turn] Give up to 2 rested DON!! cards to your Leader
 * or 1 of your Characters."
 * Q&A: the DON!! all go to one card: a Leader and a Character cannot each get one.
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import {
  abilities,
  activate,
  canActivate,
  choices,
  donOf,
  kind,
  optionChoices,
  VAN,
} from './kit.ts';
import { mg, SC } from './helpers-op05-ind-g1.ts';

const CHAKA = 'OP05-008';

function game(opts: { don?: number; active?: number; rested?: number } = {}) {
  return mg(SC.dragon, {
    characters: [{ card: CHAKA, don: opts.don ?? 1 }, VAN.marco],
    costArea: { active: opts.active ?? 0, rested: opts.rested ?? 3 },
  });
}
const chaka = (g: ReturnType<typeof game>) => g.find('p1', 'characters', CHAKA);

function giveTo(g: ReturnType<typeof game>, n: number, target: string) {
  activate(g, chaka(g));
  if (kind(g) === 'choose' && optionChoices(g).length)
    act(g, { type: 'pick', choice: { option: String(n) } });
  act(g, { type: 'pick', choice: target });
}

describe('OP05-008 Chaka: [DON!! x1][Activate:Main][Once Per Turn] give up to 2 rested DON!! to the Leader or 1 Character', () => {
  it('gives 2 rested DON!! to my Leader (5000 to 7000) and they leave the rested pool', () => {
    const g = game();
    giveTo(g, 2, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 1 });
  });

  it('gives them to a Character instead (Marco 5000 to 7000)', () => {
    const g = game();
    const marco = g.find('p1', 'characters', VAN.marco);
    giveTo(g, 2, marco);
    expect(g.power(marco)).toBe(7000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the target pick is a single card: it is not possible to split the DON!! between Leader and a Character', () => {
    const g = game();
    activate(g, chaka(g));
    if (kind(g) === 'choose' && optionChoices(g).length)
      act(g, { type: 'pick', choice: { option: '2' } });
    act(g, { type: 'pick', choice: g.leader('p1') });
    // After the one target pick the effect is finished: no second target is requested.
    expect(kind(g)).toBe('main');
    expect(g.power(g.find('p1', 'characters', VAN.marco))).toBe(5000);
  });

  it('only rested DON!! are given: with all DON!! active nothing can be given', () => {
    const g = game({ active: 3, rested: 0 });
    if (abilities(g, chaka(g)).length > 0) {
      activate(g, chaka(g));
      if (kind(g) === 'choose' && optionChoices(g).length) {
        expect(optionChoices(g).filter((o) => o !== '0')).toEqual([]);
      }
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3 });
  });

  it('"up to 2": with only 1 rested DON!!, at most 1 is given', () => {
    const g = game({ active: 2, rested: 1 });
    activate(g, chaka(g));
    if (kind(g) === 'choose' && optionChoices(g).length) {
      expect(optionChoices(g)).not.toContain('2');
      act(g, { type: 'pick', choice: { option: '1' } });
    }
    act(g, { type: 'pick', choice: g.leader('p1') });
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('"up to": giving 0 is allowed and gives nothing', () => {
    const g = game();
    activate(g, chaka(g));
    expect(optionChoices(g)).toContain('0');
    act(g, { type: 'pick', choice: { option: '0' } });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 3 });
  });

  it('the target pick offers my Leader and my Characters only', () => {
    const g = game();
    activate(g, chaka(g));
    if (kind(g) === 'choose' && optionChoices(g).length)
      act(g, { type: 'pick', choice: { option: '2' } });
    expect(choices(g).sort()).toEqual(
      [g.leader('p1'), chaka(g), g.find('p1', 'characters', VAN.marco)].sort(),
    );
  });

  it('[DON!! x1]: without a DON!! given to Chaka, it cannot be activated', () => {
    const g = game({ don: 0 });
    expect(canActivate(g, chaka(g))).toBe(false);
  });

  it('[Once Per Turn]: after one use it is not offered again', () => {
    const g = game({ rested: 4 });
    giveTo(g, 1, g.leader('p1'));
    expect(canActivate(g, chaka(g))).toBe(false);
  });
});
