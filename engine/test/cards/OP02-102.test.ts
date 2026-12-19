/** OP02-102 Smoker. */
import { describe, expect, it } from 'vitest';
import { effectKo, battleOn } from './helpers-op03g4.ts';
import { attackLeader, lower, mk, RED, V } from './helpers-op02g5.ts';

const ID = 'OP02-102';
const attack = (p1: string[], p2: string[]) => {
  const g = mk(RED, { characters: [ID, ...p1] }, { characters: p2 });
  return g;
};
const power = (g: ReturnType<typeof mk>) => g.power(g.find('p1', 'characters', ID));

describe('OP02-102 Smoker', () => {
  it('cannot be K.O.d by effects', () => {
    expect(
      effectKo({ card: ID })
        .zone('p1', 'characters')
        .map((c) => c.card),
    ).toEqual([ID]);
  });

  it('is still K.O.d in battle', () => {
    expect(battleOn({ card: ID }).zone('p1', 'characters')).toHaveLength(0);
  });

  it('[When Attacking]: with a Character with a cost of 0 it gains +2000 power during this battle', () => {
    const g = attack([], [V.c1]);
    lower(g, 'p2', V.c1, 1);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(power(g)).toBe(6000);
  });

  it('two Characters with a cost of 0 give +2000, not +4000 (Q73)', () => {
    const g = attack([V.c1], [V.c1]);
    lower(g, 'p2', V.c1, 1);
    lower(g, 'p1', V.c1, 1);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(power(g)).toBe(6000);
  });

  it('without a Character with a cost of 0 there is no bonus', () => {
    const g = attack([], [V.c1]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(power(g)).toBe(4000);
  });
});
