/** ST01-002 Usopp. */
import { describe, expect, it } from 'vitest';
import { dec, endCounter, expectDecision, game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';
import { buff, trigGame } from './helpers-op11g1.ts';

const ID = 'ST01-002';
const B5 = 'OP09-109'; // [Blocker] 5000
const B4 = 'OP02-038'; // [Blocker] 4000
const canBlock = (g: ReturnType<typeof game>, blocker: string) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === blocker);

const attack = (don: number, opp: string[]) => {
  const g = game(
    {
      leader: PLAIN_PURPLE,
      characters: [{ card: ID, don }],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: opp.map((card) => ({ card })) },
  );
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};

describe('ST01-002 Usopp', () => {
  it('[DON!! x2] [When Attacking]: a [Blocker] with 5000 power (boundary) cannot be activated', () => {
    const g = attack(2, [B5]);
    expectDecision(g, 'block', 'p2');
    expect(canBlock(g, g.find('p2', 'characters', B5))).toBe(false);
  });

  it('a [Blocker] with 4000 power can still block; only the strong one is locked', () => {
    const g = attack(2, [B5, B4]);
    expect(canBlock(g, g.find('p2', 'characters', B4))).toBe(true);
    expect(canBlock(g, g.find('p2', 'characters', B5))).toBe(false);
  });

  it('must not fire with only 1 DON!! given', () => {
    const g = attack(1, [B5]);
    expect(canBlock(g, g.find('p2', 'characters', B5))).toBe(true);
  });

  it('Q3: a Blocker that blocked at 4000 and is then pumped past 5000 stays the target', () => {
    const g = attack(2, [B4]);
    g.act({ type: 'block', blocker: g.find('p2', 'characters', B4) });
    buff(g, g.find('p2', 'characters', B4), 2000, 'p2');
    endCounter(g);
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    // Usopp (4000) did not beat the pumped 6000 Blocker, and the Leader was not hit.
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });

  it('[Trigger]: play this card', () => {
    const g = trigGame(ID, {}, [V.c1]);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
