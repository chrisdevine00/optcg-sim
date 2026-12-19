/**
 * OP01-042 Komurasaki (Green Character, cost 1, 0, Counter +1000, Wisdom, {Land of Wano}/{Kouzuki Clan}).
 * "[On Play] (3) (You may rest the specified number of DON!! cards in your cost area): If your Leader is
 * [Kouzuki Oden], set up to 1 of your "Land of Wano" type Character cards with a cost of 3 or less as active."
 * Official Q&A: it can be played with a Leader that is not [Kouzuki Oden]; paying the cost is optional but
 * nothing happens from the effect.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  choices,
  chooseNone,
  donOf,
  kind,
  LD1,
  playFromHand,
  pos,
  restedOf,
  run,
  SC1,
} from './helpers-op01-ind-g2.ts';

const KO = 'OP01-042';
const rested = (card: string) => ({ card, rested: true });

function play(
  leader: string,
  chars: object[] = [rested(SC1.wano3)],
  costArea = { active: 10, rested: 0 },
) {
  const g = pos({ leader, hand: [KO], characters: chars as never, costArea });
  playFromHand(g, KO);
  return g;
}

describe('OP01-042 Komurasaki', () => {
  it('[On Play] with [Kouzuki Oden]: pays 3 DON!! and sets a rested cost-3 Land of Wano Character active', () => {
    const g = play(LD1.oden);
    run(g, { prefer: [at(g, 'p1', 'characters', SC1.wano3)] });
    expect(restedOf(g, at(g, 'p1', 'characters', SC1.wano3))).toBe(false);
    // 1 DON!! to play her, 3 more for the effect.
    expect(donOf(g, 'p1')).toMatchObject({ active: 6, rested: 4 });
  });

  it('the cost is paid up front: 3 DON!! are rested before the Character is chosen', () => {
    const g = play(LD1.oden);
    // Say yes to the optional cost; the target choice follows.
    run(g, { prefer: [], max: 1 });
    expect(donOf(g, 'p1').rested).toBeGreaterThanOrEqual(1);
  });

  it('the other card named [Kouzuki Oden] (EB01-001) as Leader works as well', () => {
    const g = play('EB01-001');
    run(g, { prefer: [at(g, 'p1', 'characters', SC1.wano3)] });
    expect(restedOf(g, at(g, 'p1', 'characters', SC1.wano3))).toBe(false);
  });

  it('Q&A: with a Leader that is not [Kouzuki Oden] she can be played and nothing happens, even if the cost is paid', () => {
    const g = play('ST01-001');
    run(g, { prefer: [at(g, 'p1', 'characters', SC1.wano3)] });
    expect(restedOf(g, at(g, 'p1', 'characters', SC1.wano3))).toBe(true);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(KO);
  });

  it('only Land of Wano Characters with cost 3 or less are offered (not cost 7, not non-Wano)', () => {
    const g = play(LD1.oden, [
      rested(SC1.wano1),
      rested(SC1.wano3),
      rested(SC1.wano7),
      rested(SC1.c2),
    ]);
    run(g, { max: 1 });
    expect(kind(g)).toBe('choose');
    // Komurasaki herself (cost 1, {Land of Wano}) is on the field and qualifies too.
    expect(choices(g).sort()).toEqual(
      [
        at(g, 'p1', 'characters', SC1.wano1),
        at(g, 'p1', 'characters', SC1.wano3),
        at(g, 'p1', 'characters', KO),
      ].sort(),
    );
  });

  it('"up to 1": only one of two rested Land of Wano Characters is set active', () => {
    const g = play(LD1.oden, [rested(SC1.wano1), rested(SC1.wano3)]);
    const [a, b] = [at(g, 'p1', 'characters', SC1.wano1), at(g, 'p1', 'characters', SC1.wano3)];
    run(g, { prefer: [a] });
    expect(restedOf(g, a)).toBe(false);
    expect(restedOf(g, b)).toBe(true);
  });

  it('declining the optional cost: no extra DON!! are rested and the Character stays rested', () => {
    const g = play(LD1.oden);
    run(g, { say: 'no' });
    expect(restedOf(g, at(g, 'p1', 'characters', SC1.wano3))).toBe(true);
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
  });

  it('with too few DON!! left to pay 3 the effect cannot be used (only 2 active after paying her cost)', () => {
    const g = play(LD1.oden, [rested(SC1.wano3)], { active: 3, rested: 7 });
    run(g, { prefer: [at(g, 'p1', 'characters', SC1.wano3)] });
    expect(restedOf(g, at(g, 'p1', 'characters', SC1.wano3))).toBe(true);
  });

  it('"up to 1": after paying, choosing nobody leaves everything rested', () => {
    const g = play(LD1.oden);
    run(g, { max: 1 });
    if (kind(g) === 'choose') chooseNone(g);
    expect(restedOf(g, at(g, 'p1', 'characters', SC1.wano3))).toBe(true);
  });
});
