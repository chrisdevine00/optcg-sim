/** OP07-036 Demonic Aura Nine-Sword Style Asura Demon Nine Flash. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  choices,
  decline,
  dec,
  expectDecision,
  isRested,
  mk,
  pick,
  play,
  trigGame,
  V,
  none,
} from './helpers-op07g2.ts';

const ID = 'OP07-036';
const start = (p1: Record<string, unknown> = {}) => {
  const g = mk({ hand: [ID], characters: [V.c3, V.c1], ...p1 }, { characters: [V.c5, V.c4, V.c6] });
  play(g, ID);
  return g;
};

describe('OP07-036 Demonic Aura Nine-Sword Style Asura Demon Nine Flash', () => {
  it('[Main]: +3000 power, then rests one of your Characters with cost 3+ to rest an opposing cost 5-or-less Character', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    accept(g);
    // Only the cost-3 Character can be rested (cost 1 is too low); a lone candidate is taken.
    expect(isRested(g, at(g, 'p1', 'characters', V.c3))).toBe(true);
    expect(isRested(g, at(g, 'p1', 'characters', V.c1))).toBe(false);
    // Opposing candidates: cost 5 and 4, not the cost-6 one.
    expect(choices(g).sort()).toEqual(
      [at(g, 'p2', 'characters', V.c5), at(g, 'p2', 'characters', V.c4)].sort(),
    );
    pick(g, [at(g, 'p2', 'characters', V.c5)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c5))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(false);
  });

  it('the +3000 can go to a Character, which can then be the one rested', () => {
    const g = start({ characters: [V.c3] });
    pick(g, [at(g, 'p1', 'characters', V.c3)]);
    expect(g.power(at(g, 'p1', 'characters', V.c3))).toBe(8000);
    accept(g);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
  });

  it('"you may": declining the rest rests nothing, the +3000 stays', () => {
    const g = start();
    pick(g, [g.leader('p1')]);
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(isRested(g, at(g, 'p1', 'characters', V.c3))).toBe(false);
    expectDecision(g, 'main', 'p1');
    expect(isRested(g, at(g, 'p2', 'characters', V.c5))).toBe(false);
  });

  it('"If you do": with no Character of cost 3 or more nothing is rested on either side', () => {
    const g = start({ characters: [V.c1, V.c2] });
    pick(g, [g.leader('p1')]);
    if (dec(g)?.kind === 'optional') decline(g);
    expectDecision(g, 'main', 'p1');
    for (const c of [V.c5, V.c4, V.c6])
      expect(isRested(g, at(g, 'p2', 'characters', c))).toBe(false);
  });

  it('"up to 1" for the +3000 and for the second rest may be left empty', () => {
    const g = start();
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    accept(g);
    none(g);
    expect(isRested(g, at(g, 'p1', 'characters', V.c3))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', V.c5))).toBe(false);
  });

  it('[Trigger]: rests up to 1 opposing Character with a cost of 4 or less (5 is not offered)', () => {
    const g = trigGame(ID, {}, [V.c4, V.c5]);
    g.act({ type: 'trigger', activate: true });
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', V.c4)]);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
  });
});
