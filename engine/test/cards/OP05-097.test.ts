/** OP05-097 Mary Geoise: [Your Turn] the cost of playing {Celestial Dragons} Character cards with cost 2 or more from your hand is reduced by 1. */
import { describe, expect, it } from 'vitest';
import { V, play } from './helpers.ts';
import { mk } from './helpers-a09g1.ts';

const ID = 'OP05-097';
const JALMAC = 'OP13-085'; // {Celestial Dragons}, cost 2
const ROSWARD = 'OP05-092'; // {Celestial Dragons}, cost 5

/** Is playing `card` from the hand legal with the DON!! the position has? (the play cost is paid from the cost area) */
const canPlay = (g: ReturnType<typeof mk>, card: string): boolean =>
  g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', card));
const withDon = (n: number, hand: string[], stage?: string) =>
  mk({ ...(stage ? { stage } : {}), hand, costArea: { active: n, rested: 0 } });

describe('OP05-097 Mary Geoise', () => {
  it('reduces the cost of a {Celestial Dragons} Character in hand by 1 on your turn', () => {
    expect(canPlay(withDon(1, [JALMAC], ID), JALMAC)).toBe(true);
    expect(canPlay(withDon(4, [ROSWARD], ID), ROSWARD)).toBe(true);
    expect(canPlay(withDon(3, [ROSWARD], ID), ROSWARD)).toBe(false);
  });

  it('the Character can be played paying the reduced cost', () => {
    const g = mk({ stage: ID, hand: [JALMAC], costArea: { active: 1, rested: 0 } });
    play(g, JALMAC);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([JALMAC]);
  });

  it('does not touch other Characters', () => {
    expect(canPlay(withDon(1, [V.c2], ID), V.c2)).toBe(false);
    expect(canPlay(withDon(2, [V.c2], ID), V.c2)).toBe(true);
  });

  it('does nothing without the Stage on the field', () => {
    expect(canPlay(withDon(1, [JALMAC]), JALMAC)).toBe(false);
    expect(canPlay(withDon(2, [JALMAC]), JALMAC)).toBe(true);
  });

  it("an opponent's Mary Geoise does not reduce your cost", () => {
    const g = mk({ hand: [JALMAC], costArea: { active: 1, rested: 0 } }, { stage: ID });
    expect(canPlay(g, JALMAC)).toBe(false);
  });
});
