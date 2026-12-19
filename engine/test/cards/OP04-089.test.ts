/** OP04-089 Bartolomeo. Keyword-only card: the verified override gives [Blocker]; no script. */
import { describe, expect, it } from 'vitest';
import { dec, game, PLAIN_PURPLE, V } from './helpers.ts';
import { OTHER_LEADER } from './helpers-op04g4.ts';

const ID = 'OP04-089';
const attacked = (rested: boolean) => {
  const g = game(
    { leader: OTHER_LEADER, characters: [{ card: ID, rested }] },
    { leader: PLAIN_PURPLE, characters: [V.c3] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
  return g;
};
const canBlock = (g: ReturnType<typeof attacked>) =>
  g.isLegal({ type: 'block', blocker: g.find('p1', 'characters', ID), player: 'p1' });

describe('OP04-089 Bartolomeo', () => {
  it('prints [Blocker]: he can block an attack on the Leader and becomes the target', () => {
    const g = attacked(false);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
    expect(canBlock(g)).toBe(true);
    g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(dec(g)?.kind).toBe('counter');
  });

  it('a rested Bartolomeo cannot block', () => {
    expect(canBlock(attacked(true))).toBe(false);
  });
});
