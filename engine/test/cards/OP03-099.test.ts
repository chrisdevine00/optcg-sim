/** OP03-099 Charlotte Katakuri (Leader). QA-OP03 Q41, Q42. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, option, passBlock, endCounter, takeDamage, V } from './helpers.ts';
import { ids, mk, PLAIN_BLUE } from './helpers-op03g1.ts';

const ID = 'OP03-099';
const pos = (p1: object = {}, p2: object = {}, donGiven = 1) =>
  mk(
    {
      leader: { card: ID, don: donGiven },
      costArea: { active: 9, rested: 0 },
      life: [V.c1, V.c2, V.c3],
      ...p1,
    },
    { leader: PLAIN_BLUE, life: [V.c4, V.c5, V.c6], ...p2 },
  );
const attack = (g: ReturnType<typeof pos>) =>
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });

describe('OP03-099 Charlotte Katakuri', () => {
  it('[DON!! x1][When Attacking]: look at up to 1 card from the top of your Life and place it at the top or bottom; the Leader gains +1000 power during this battle', () => {
    const g = pos();
    attack(g);
    expect(dec(g)?.kind).toBe('choose');
    option(g, 'you');
    option(g, 'bottom');
    expect(ids(g, 'p1', 'life')).toEqual([V.c2, V.c3, V.c1]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expectDecision(g, 'block', 'p2');
    passBlock(g);
    endCounter(g);
    takeDamage(g);
    expect(g.power(g.leader('p1'))).toBe(6000); // 5000 + the given DON!!: the +1000 ended with the battle
  });

  it("may look at your opponent's top Life card instead, and put it at the top", () => {
    const g = pos();
    attack(g);
    option(g, 'opponent');
    option(g, 'top');
    expect(ids(g, 'p2', 'life')).toEqual([V.c4, V.c5, V.c6]);
    expect(ids(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it("opponent's Life card placed at the bottom", () => {
    const g = pos();
    attack(g);
    option(g, 'opponent');
    option(g, 'bottom');
    expect(ids(g, 'p2', 'life')).toEqual([V.c5, V.c6, V.c4]);
  });

  it('"up to 1": looking at none still gives the +1000 (the "Then" does not depend on the look)', () => {
    const g = pos();
    attack(g);
    option(g, 'none');
    expect(ids(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('Q41: the +1000 is gained when there is no Life card to look at', () => {
    const g = pos({ life: [] }, { life: [] });
    attack(g);
    if (dec(g)?.kind === 'choose') option(g, 'none');
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('Q42: a face-up Life card may be looked at and placed, and it stays face-up; the +1000 is still gained', () => {
    const g = pos({ life: [{ card: V.c1, faceUp: true }, V.c2, V.c3] });
    attack(g);
    option(g, 'you');
    option(g, 'bottom');
    expect(ids(g, 'p1', 'life')).toEqual([V.c2, V.c3, V.c1]);
    expect(g.zone('p1', 'life').at(-1)!.faceUp).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('with no DON!! given the ability does not fire', () => {
    const g = pos({}, {}, 0);
    attack(g);
    expectDecision(g, 'block', 'p2');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
