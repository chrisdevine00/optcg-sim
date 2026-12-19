/**
 * OP05-009 Toh-Toh (Character, Red, cost 1, 0 power, Counter +2000, Alabasta).
 *
 * Card text: "[On Play] Draw 1 card if your Leader has 0 power or less."
 *
 * GAP: a Leader at 0 power or less cannot be built from the scripted cards (the only −10000 [Trigger]
 * cards, OP01-026 and OP03-019, are not scripted yet), so the "draws" branch has no test here; the
 * negative side and the stats are tested.
 */
import { describe, expect, it } from 'vitest';
import { attack, play, passBlock } from '../helpers.ts';
import { accept, kind, offered, useCounter } from './kit.ts';
import { mg, og, SC } from './helpers-op05-ind-g1.ts';

function playTohToh(leader: string, m: Record<string, unknown> = {}) {
  const g = mg(leader, { hand: [SC.tohToh], costArea: { active: 1, rested: 0 }, ...m });
  play(g, g.find('p1', 'hand', SC.tohToh));
  if (offered(g, 'p1')) accept(g);
  return g;
}

describe('OP05-009 Toh-Toh: [On Play] draw 1 if my Leader has 0 power or less', () => {
  it('my Leader has 5000 power: nothing is drawn', () => {
    const g = playTohToh(SC.dragon);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
    expect(kind(g)).toBe('main');
  });

  it('a different, multicolored Leader (Law, 5000 power) draws nothing either', () => {
    const g = playTohToh(SC.law);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('Toh-Toh has 0 power and enters play', () => {
    const g = playTohToh(SC.dragon);
    expect(g.power(g.find('p1', 'characters', SC.tohToh))).toBe(0);
  });

  it('no draw with other cards in hand: the hand only loses the played card', () => {
    const g = playTohToh(SC.luffy, { hand: [SC.tohToh, SC.hack] });
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
  });

  it('printed stats: cost 1, 0 power, and a Counter value of +2000 usable from hand', () => {
    const g = og(SC.dragon, { hand: [SC.tohToh] });
    const marcoAttack = g.find('p2', 'leader', 'ST03-001');
    attack(g, marcoAttack, g.leader('p1'));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', SC.tohToh), g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('it can be played from hand for 1 DON!! (cost 1) and leaves the hand', () => {
    const g = playTohToh(SC.dragon);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });
});
