/** OP10-010 Chadros.Higelyges (Brownbeard). */
import { describe, expect, it } from 'vitest';
import { passBlock, endCounter, dec, V } from './helpers.ts';
import { game, PLAIN_BLUE, BLACK_LEADER } from './helpers-op07g1.ts';

const ID = 'OP10-010';

const attack = (chars: string[], given = 0) => {
  const g = game(
    { leader: BLACK_LEADER, characters: [ID, ...chars], costArea: { active: 5, rested: 0 } },
    { leader: PLAIN_BLUE },
  );
  const me = g.find('p1', 'characters', ID);
  for (let i = 0; i < given; i++) g.act({ type: 'giveDon', target: me } as never);
  g.act({ type: 'attack', attacker: me, target: g.leader('p2') });
  return { g, me };
};

describe('OP10-010 Chadros.Higelyges (Brownbeard)', () => {
  it('[When Attacking] with no Character of 6000 power or more: +1000 power during this turn', () => {
    const { g, me } = attack([V.c1]);
    expect(g.power(me)).toBe(6000);
    // block step: the power is now 6000
    expect(dec(g)?.kind).toBe('block');
    passBlock(g);
    endCounter(g);
  });

  it('with exactly 1 Character of 6000 or more (another one): still +1000 ("1 or less")', () => {
    const { g, me } = attack([V.c4]); // 6000
    expect(g.power(me)).toBe(6000);
  });

  it('with 2 Characters of 6000 power or more: no bonus', () => {
    const { g, me } = attack([V.c4, V.c5]); // 6000, 7000
    expect(g.power(me)).toBe(5000);
  });

  it('QA-OP10 Q5: 6000 power from given DON!! counts, and this Character counts itself (only one of 6000: +1000)', () => {
    const { g, me } = attack([], 1); // 5000 + 1000 from a DON!! = 6000, itself the only one
    expect(g.power(me)).toBe(7000);
  });

  it('QA-OP10 Q5: with DON!! power plus another 6000 Character there are 2: no bonus', () => {
    const { g, me } = attack([V.c4], 1);
    expect(g.power(me)).toBe(6000);
  });
});
