/** OP03-011 Blamenco. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, V } from './helpers.ts';
import { attackLeader, canPick, mk, PLAIN_BLUE } from './helpers-op03g1.ts';

const ID = 'OP03-011';
const start = (donGiven = 1) => {
  const g = mk(
    { characters: [{ card: ID, don: donGiven }], costArea: { active: 9, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c4, V.c2] },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP03-011 Blamenco', () => {
  it("[DON!! x1][When Attacking]: give up to 1 of your opponent's Characters -2000 power during this turn", () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', V.c2))).toBe(4000);
  });

  it('only Characters can be chosen: the opposing Leader is not offered', () => {
    const g = start();
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('"up to 1": may choose none', () => {
    const g = start();
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });

  it('the lowering lasts the rest of the turn', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
  });

  it('without a DON!! given the ability does not fire', () => {
    const g = start(0);
    expect(dec(g)?.kind).toBe('block');
  });
});
