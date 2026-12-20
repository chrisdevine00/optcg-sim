/** OP02-112 Bell-mère. */
import { withAbilities } from '../../src/testing.ts';
import { describe, expect, it } from 'vitest';
import { none } from './helpers.ts';
import { canPick, choose, costOf, mk, RED, rested, V } from './helpers-op02g5.ts';

const ID = 'OP02-112';
const act = (g: ReturnType<typeof mk>) =>
  g.act({ type: 'activate', card: g.find('p1', 'characters', ID), ability: 'activate' });

describe('OP02-112 Bell-mère', () => {
  it('[Activate: Main] rests it: -1 cost on an opponent Character, then +1000 power to a Leader or Character', () => {
    const g = mk(RED, { characters: [ID, V.c2] }, { characters: [V.c4] });
    act(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(costOf(g, 'p2', V.c4)).toBe(3);
    choose(g, g.find('p1', 'characters', V.c2));
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(5000);
  });

  it('the +1000 may go to your Leader', () => {
    const g = mk(RED, { characters: [ID] }, { characters: [V.c4] });
    act(g);
    none(g);
    choose(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('Q77: with no opponent Character the +1000 is still given', () => {
    const g = mk(RED, { characters: [ID] });
    act(g);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    choose(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('an opponent Character cannot receive the +1000, and "up to 1" may be none', () => {
    const g = mk(RED, { characters: [ID] }, { characters: [V.c4] });
    act(g);
    none(g);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('a rested Bell-mère cannot activate (the rest is the cost)', () => {
    const g = mk(RED, { characters: [rested(ID)] }, { characters: [V.c4] });
    g.state = withAbilities(g.state, 'ST01-001', []);
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
  });
});
