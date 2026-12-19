/** OP06-073 Shiki. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, play } from './helpers.ts';
import { dn, mk, V } from './helpers-op06g3.ts';
import { canBlockWith, oppAttack } from './helpers-op15g2.ts';

const ID = 'OP06-073';
const start = (mine: number) => mk({ hand: [ID, V.c1], costArea: dn(mine) }, {});

describe('OP06-073 Shiki', () => {
  it('has [Blocker]', () => {
    const g = oppAttack({ leader: 'ST04-001', characters: [ID] });
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });

  it('[On Play] with 8 or more DON!! draws 1 and trashes 1 card from the hand', () => {
    const g = start(8);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
  });

  it('the trashed card may be the one just drawn', () => {
    const g = start(10);
    play(g, ID);
    const drawn = g.zone('p1', 'hand').find((c) => c.card !== V.c1)!;
    pick(g, [drawn.instance]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([V.c1]);
  });

  it('with 7 DON!! nothing happens', () => {
    const g = start(7);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('given DON!! count towards the 8', () => {
    const g = mk({ hand: [ID, V.c1], costArea: dn(6), leader: { card: 'ST04-001', don: 2 } }, {});
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
  });
});
