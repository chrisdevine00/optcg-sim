/** ST10-004 Sanji. */
import { describe, expect, it } from 'vitest';
import { play, V } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { mk } from './helpers-st1011g1.ts';

const ID = 'ST10-004';
const six = { costArea: { active: 6, rested: 0 } };
const rush = (g: ReturnType<typeof mk>) => g.card(g.find('p1', 'characters', ID)).keywords;
const canAttack = (g: ReturnType<typeof mk>) =>
  g.isLegal({
    type: 'attack',
    attacker: g.find('p1', 'characters', ID),
    target: g.leader('p2'),
    player: 'p1',
  });

describe('ST10-004 Sanji', () => {
  it('[On Play]: if the opponent has a Character with 5000 power or more, gains [Rush] this turn and can attack', () => {
    const g = mk({ hand: [ID], ...six }, { characters: [V.c3] });
    play(g, ID);
    expect(rush(g)).toContain('Rush');
    expect(canAttack(g)).toBe(true);
  });

  it('exactly 5000 qualifies, 4000 does not', () => {
    const no = mk({ hand: [ID], ...six }, { characters: [V.c2] });
    play(no, ID);
    expect(rush(no)).not.toContain('Rush');
    expect(canAttack(no)).toBe(false);
  });

  it('the opponent Leader does not count (only Characters)', () => {
    const g = mk({ hand: [ID], ...six });
    play(g, ID);
    expect(rush(g)).not.toContain('Rush');
  });

  it('QA-ST10 Q5: [Rush] is kept when the opponent no longer has a 5000-power Character', () => {
    const g = mk({ hand: [ID], ...six }, { characters: [V.c3] });
    play(g, ID);
    koBy(g, 'p2', V.c3, 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(rush(g)).toContain('Rush');
    expect(canAttack(g)).toBe(true);
  });
});
