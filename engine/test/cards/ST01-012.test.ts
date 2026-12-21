/** ST01-012 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { withKeywords } from '../../src/testing.ts';
import { expectDecision, game, passBlock, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'ST01-012';
const B2 = 'EB01-017'; // [Blocker] 2000
const B5 = 'OP09-109'; // [Blocker] 5000
const canBlock = (g: ReturnType<typeof game>, blocker: string) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === blocker);

const attack = (don: number, opp: string[], extra: string[] = []) => {
  const g = game(
    {
      leader: PLAIN_PURPLE,
      characters: [{ card: ID, don }, ...extra],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: opp.map((card) => ({ card })) },
  );
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};

describe('ST01-012 Monkey.D.Luffy', () => {
  it('has [Rush] and can attack the turn it is played', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: [ID], costArea: { active: 9, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
    const c = g.find('p1', 'characters', ID);
    expect(g.card(c).keywords).toContain('Rush');
    expect(g.isLegal({ type: 'attack', attacker: c, target: g.leader('p2'), player: 'p1' })).toBe(
      true,
    );
  });

  it('[DON!! x2] [When Attacking]: no [Blocker] can be activated this battle', () => {
    const g = attack(2, [B2, B5]);
    expectDecision(g, 'block', 'p2');
    expect(canBlock(g, g.find('p2', 'characters', B2))).toBe(false);
    expect(canBlock(g, g.find('p2', 'characters', B5))).toBe(false);
  });

  it('a Character that gains [Blocker] after the [When Attacking] cannot block this battle either', () => {
    const g = attack(2, [V.c1]);
    expectDecision(g, 'block', 'p2');
    g.state = withKeywords(g.state, V.c1, ['Blocker']);
    expect(canBlock(g, g.find('p2', 'characters', V.c1))).toBe(false);
  });

  it('must not fire with only 1 DON!! given', () => {
    const g = attack(1, [B2]);
    expect(canBlock(g, g.find('p2', 'characters', B2))).toBe(true);
  });

  it('Q9: the lock ends with the battle: a later attack by another Character can be blocked', () => {
    const g = attack(2, [B2], [V.c3]);
    passBlock(g);
    g.act({ type: 'endCounter' });
    while (g.decider === 'p2') g.act({ type: 'trigger', activate: false });
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c3), target: g.leader('p2') });
    expect(canBlock(g, g.find('p2', 'characters', B2))).toBe(true);
  });
});
