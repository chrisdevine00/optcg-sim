/** OP02-001 Edward.Newgate (Leader). */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, game, hand, PLAIN_BLUE, pick, play, times, V } from './helpers.ts';

const ID = 'OP02-001';
const start = (life: string[] = [V.c1, V.c2, V.c3], extra: Parameters<typeof game>[2] = {}) =>
  game(
    { leader: ID, life, hand: [], costArea: { active: 10, rested: 0 } },
    { leader: PLAIN_BLUE },
    extra,
  );

describe('OP02-001 Edward.Newgate', () => {
  it('[End of Your Turn]: adds the top Life card to your hand', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c2, V.c3]);
  });

  it('is mandatory and is not damage: no choice, no [Trigger]', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    expect(dec(g)?.kind).not.toBe('optional');
    expect(g.eventsOfType('TriggerActivated')).toHaveLength(0);
  });

  it('QA-OP02 Q1: with no Life cards nothing happens and you do not lose', () => {
    const g = start([]);
    g.act({ type: 'endTurn' });
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(0);
    expect(dec(g)?.player).toBe('p2');
  });

  it("must not fire at the end of your opponent's turn", () => {
    const g = start(times(3, BLUE), { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'endTurn' });
    expect(g.life('p1')).toBe(3);
    expect(hand(g, 'p1')).toHaveLength(1); // only the draw for its own turn
  });

  it('reading (R1): OP02-004 "cannot add Life cards to your hand using your own effects" stops it that turn', () => {
    const g = game(
      { leader: ID, life: times(3, BLUE), hand: ['OP02-004'], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP02-004');
    pick(g, [g.leader('p1')]);
    g.act({ type: 'endTurn' });
    expect(g.life('p1')).toBe(3);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
