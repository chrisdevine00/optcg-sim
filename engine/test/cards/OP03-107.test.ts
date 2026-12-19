/** OP03-107 Charlotte Galette (a [Blocker] only: a verified override, no script). */
import { describe, expect, it } from 'vitest';
import { expectDecision, passBlock, V } from './helpers.ts';
import { mk } from './helpers-op03g5.ts';

const ID = 'OP03-107';

describe('OP03-107 Charlotte Galette', () => {
  it('[Blocker]: it can be declared as the blocker of an attack', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c7] }, { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    expectDecision(g, 'block', 'p1');
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(true);
    passBlock(g);
  });

  it('a Character without [Blocker] has no block option', () => {
    const g = mk({ characters: [V.c3] }, { characters: [V.c7] }, { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
  });
});
