/** P-018 Bartolomeo: [Blocker] only (no script; the printed keyword in cards/data). */
import { describe, expect, it } from 'vitest';
import { ch, mk, V } from './helpers-st0109g7.ts';

const ID = 'P-018';

describe('P-018 Bartolomeo', () => {
  it('is printed [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(ch(g, 'p1', ID)).keywords).toContain('Blocker');
  });

  it('it can block an attack on your Leader and becomes rested', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c3] }, { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'attack', attacker: ch(g, 'p2', V.c3), target: g.leader('p1') });
    expect(g.legal().some((a) => a.type === 'block' && a.blocker === ch(g, 'p1', ID))).toBe(true);
    g.act({ type: 'block', blocker: ch(g, 'p1', ID) });
    expect(g.card(ch(g, 'p1', ID)).rested).toBe(true);
  });
});
