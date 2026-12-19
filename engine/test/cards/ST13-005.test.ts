/** ST13-005 Emporio.Ivankov (Character, cost 3, [Blocker]). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  canPick,
  dec,
  decline,
  mk,
  none,
  option,
  pick,
  play,
  trash,
  V,
} from './helpers-a09g4.ts';

const ID = 'ST13-005';
const start = (life: string[], hand: string[] = [V.c5, V.c4]) =>
  mk({ hand: [ID, ...hand], life, costArea: { active: 5, rested: 0 } }, {});

describe('ST13-005 Emporio.Ivankov', () => {
  it('[On Play] trash a Life card (top or bottom): reveal a cost-5 Character from hand and add it to the top of Life face-down', () => {
    const g = start([V.c1, V.c2]);
    play(g, ID);
    accept(g);
    option(g, 'top');
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(canPick(g, g.find('p1', 'hand', V.c4))).toBe(false);
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expect(g.zone('p1', 'life')[0]).toMatchObject({ card: V.c5, faceUp: false });
    expect(g.life('p1')).toBe(2);
    expect(g.eventsOfType('CardRevealed').some((e) => e.card === V.c5)).toBe(true);
  });

  it('the bottom card may be trashed; "up to 1" may add none', () => {
    const g = start([V.c1, V.c2]);
    play(g, ID);
    accept(g);
    option(g, 'bottom');
    expect(trash(g, 'p1')).toEqual([V.c2]);
    none(g);
    expect(g.life('p1')).toBe(1);
  });

  it('declining the cost does nothing', () => {
    const g = start([V.c1]);
    play(g, ID);
    decline(g);
    expect(g.life('p1')).toBe(1);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with 0 Life the cost cannot be paid', () => {
    const g = start([]);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.life('p1')).toBe(0);
  });
});
