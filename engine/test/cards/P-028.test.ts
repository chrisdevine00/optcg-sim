/** P-028 Portgas.D.Ace: [Double Attack] only (no script; the printed keyword in cards/data). */
import { describe, expect, it } from 'vitest';
import { ch, finishBattle, mk } from './helpers-st0109g7.ts';

const ID = 'P-028';

describe('P-028 Portgas.D.Ace', () => {
  it('is printed [Double Attack]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(ch(g, 'p1', ID)).keywords).toContain('Double Attack');
  });

  it('an unblocked attack on the Leader deals 2 damage', () => {
    const g = mk({ characters: [ID] });
    g.act({ type: 'attack', attacker: ch(g, 'p1', ID), target: g.leader('p2') });
    finishBattle(g);
    expect(g.life('p2')).toBe(1);
  });
});
