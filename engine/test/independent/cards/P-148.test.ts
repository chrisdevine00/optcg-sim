/**
 * P-148 Mr.3(Galdino) (Black Character, cost 5, 6000, Counter +1000, {Baroque Works}).
 * "[Blocker]
 *  [Activate: Main] [Once Per Turn] If there is a Character with a cost of 0 or with a cost of 8
 *  or more, give up to 1 rested DON!! card to your Leader or 1 of your Characters."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  at,
  attack,
  blockers,
  choose,
  chooseNone,
  decision,
  donOf,
  kind,
  playFromHand,
  pos,
  SHRINK,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-148';
const RESTED5 = { active: 5, rested: 5 };

/** Activate the once-per-turn ability; true if the engine let us and asked for a target. */
function use(g: ReturnType<typeof pos>): void {
  const id = at(g, 'p1', 'characters', U);
  act(g, { type: 'activate', card: id, ability: abilities(g, id)[0]! });
}

describe('P-148 Mr.3(Galdino)', () => {
  it('[Blocker]: it can block an attack on my Leader', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
  });

  it('a cost 8 Character of mine: gives a rested DON!! to my Leader', () => {
    const g = pos({ characters: [U, VN.c8], costArea: RESTED5 });
    use(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 4, given: 1 });
  });

  it('"there is a Character": a cost 8 Character on the opponent side counts too', () => {
    const g = pos({ characters: [U], costArea: RESTED5 }, { characters: [VN.c8] });
    use(g);
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(g.card(at(g, 'p1', 'characters', U)).don).toBe(1);
  });

  it('a cost 10 Character (8 or more) counts', () => {
    const g = pos({ characters: [U, VN.c10], costArea: RESTED5 });
    use(g);
    choose(g, [g.leader('p1')]);
    expect(donOf(g, 'p1').given).toBe(1);
  });

  it('boundary: only a cost 7 Character on the field: no DON!! is given', () => {
    const g = pos({ characters: [U, VN.c7], costArea: RESTED5 });
    const id = at(g, 'p1', 'characters', U);
    if (abilities(g, id).length) {
      use(g);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(donOf(g, 'p1').given).toBe(0);
  });

  it('no Character with cost 0 or 8+: no DON!! is given (Mr.3 himself costs 5)', () => {
    const g = pos({ characters: [U], costArea: RESTED5 }, { characters: [VN.c3] });
    const id = at(g, 'p1', 'characters', U);
    if (abilities(g, id).length) {
      use(g);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(donOf(g, 'p1').given).toBe(0);
  });

  it('a Character whose cost is reduced to 0 this turn satisfies the condition', () => {
    const g = pos(
      { characters: [U], hand: [SHRINK.cost4], costArea: { active: 10, rested: 0 } },
      { characters: [VN.c4] },
    );
    playFromHand(g, SHRINK.cost4);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c4)).cost).toBe(0);
    // Hina cost 3 rested 3 DON!!; give one of those rested DON!! now.
    use(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(donOf(g, 'p1').given).toBe(1);
  });

  it('[Once Per Turn]: after one use it is not offered again this turn', () => {
    const g = pos({ characters: [U, VN.c8], costArea: RESTED5 });
    const id = at(g, 'p1', 'characters', U);
    use(g);
    choose(g, [g.leader('p1')]);
    expect(abilities(g, id)).toEqual([]);
  });

  it('"up to 1": may give nothing', () => {
    const g = pos({ characters: [U, VN.c8], costArea: RESTED5 });
    use(g);
    chooseNone(g);
    expect(donOf(g, 'p1').given).toBe(0);
    expect(decision(g)?.kind).toBe('main');
  });
});
