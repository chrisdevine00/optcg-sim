/**
 * ST05-001 Shanks (Leader, Purple, 5000, 5 Life, {FILM}/{The Four Emperors}/{Red-Haired Pirates}).
 * "[Activate: Main] [Once Per Turn] DON!! −3: All of your "FILM" type Characters gain +2000 power during this turn."
 * Official Q&A: it cannot give the Leader +2000 power.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  donOf,
  endTurn,
  FILM,
  NF,
  payCost,
  playFromHand,
  pos,
  SHANKS,
} from './helpers-st0109-ind-g3.ts';

const U = SHANKS;
const game = (chars: string[], p1: Record<string, unknown> = {}) =>
  pos({ leader: U, characters: chars, ...p1 }, {});
const use = (g: ReturnType<typeof game>) => {
  activate(g, g.leader('p1'));
  payCost(g, 3);
};

describe('ST05-001 Shanks', () => {
  it('every FILM Character gains +2000 power this turn', () => {
    const g = game([FILM.p3000, FILM.p5000]);
    use(g);
    expect(g.power(at(g, 'p1', 'characters', FILM.p3000))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', FILM.p5000))).toBe(7000);
  });

  it('non-FILM Characters gain nothing', () => {
    const g = game([FILM.p3000, NF.p5000]);
    use(g);
    expect(g.power(at(g, 'p1', 'characters', NF.p5000))).toBe(5000);
  });

  it('Q&A: the Leader does not gain +2000 power', () => {
    const g = game([FILM.p3000]);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('opponent FILM Characters gain nothing', () => {
    const g = pos({ leader: U, characters: [FILM.p3000] }, { characters: [FILM.p5000] });
    use(g);
    expect(g.power(at(g, 'p2', 'characters', FILM.p5000))).toBe(5000);
  });

  it('DON!! −3 returns 3 DON!! to the DON!! deck', () => {
    const g = game([FILM.p3000]);
    use(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 7, deck: 3 });
  });

  it('[Once Per Turn]: not offered a second time', () => {
    const g = game([FILM.p3000]);
    use(g);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('needs 3 DON!! on the field: not offered with only 2', () => {
    const g = game([FILM.p3000], { costArea: { active: 2, rested: 0 } });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('the bonus ends with the turn', () => {
    const g = game([FILM.p3000]);
    use(g);
    endTurn(g);
    expect(g.power(at(g, 'p1', 'characters', FILM.p3000))).toBe(3000);
  });

  it('a FILM Character played after the effect resolved does not gain +2000', () => {
    const g = game([], { hand: [FILM.p3000], costArea: { active: 10, rested: 0 } });
    use(g);
    playFromHand(g, FILM.p3000);
    expect(g.power(at(g, 'p1', 'characters', FILM.p3000))).toBe(3000);
  });
});
