/** OP02-111 Fullbody. */
import { describe, expect, it } from 'vitest';
import { attackLeader, mk, RED, V } from './helpers-op02g5.ts';

const ID = 'OP02-111';
const JANGO = 'OP02-100';
const power = (p1: string[], p2: string[] = []) => {
  const g = mk(RED, { characters: [ID, ...p1] }, { characters: p2 });
  attackLeader(g, g.find('p1', 'characters', ID));
  return g.power(g.find('p1', 'characters', ID));
};

describe('OP02-111 Fullbody', () => {
  it('[When Attacking]: with [Jango] it gains +3000 power during this battle', () => {
    expect(power([JANGO])).toBe(6000);
  });

  it('without [Jango] there is no bonus', () => {
    expect(power([V.c1])).toBe(3000);
  });

  it('a [Jango] on the opponent side does not count', () => {
    expect(power([], [JANGO])).toBe(3000);
  });

  it('the bonus lasts for the battle only', () => {
    const g = mk(RED, { characters: [ID, JANGO] });
    const id = g.find('p1', 'characters', ID);
    attackLeader(g, id);
    expect(g.power(id)).toBe(6000);
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    while (g.legal().some((a) => a.type === 'trigger')) g.act({ type: 'trigger', activate: false });
    expect(g.power(id)).toBe(3000);
  });
});
