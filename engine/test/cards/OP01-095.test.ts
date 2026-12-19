/** OP01-095 Kyoshirou. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, play } from './helpers.ts';
import { mk, V } from './helpers-op01g4.ts';

const ID = 'OP01-095';
// Kyoshirou costs 5; the DON!! on the field stay the same when it is paid (active -> rested).
const start = (
  costArea: { active: number; rested: number },
  extra: Parameters<typeof mk>[0] = {},
) => {
  const g = mk({ hand: [ID], costArea, ...extra });
  play(g, ID);
  return g;
};

describe('OP01-095 Kyoshirou', () => {
  it('[On Play]: draws 1 card with 8 or more DON!! cards on your field (boundary 8)', () => {
    expect(hand(start({ active: 8, rested: 0 }), 'p1')).toHaveLength(1);
    expect(hand(start({ active: 10, rested: 0 }), 'p1')).toHaveLength(1);
  });

  it('with 7 DON!! cards on the field nothing is drawn', () => {
    const g = start({ active: 7, rested: 0 });
    expect(hand(g, 'p1')).toHaveLength(0);
    expectDecision(g, 'main', 'p1');
  });

  it('QA-OP01 Q79/Q80: all DON!! on the field count, rested ones and ones given to Characters too', () => {
    const g = start({ active: 5, rested: 0 }, { characters: [{ card: V.c1, don: 3 }] });
    expect(hand(g, 'p1')).toHaveLength(1); // 5 in the cost area + 3 given = 8
    const h = start({ active: 5, rested: 2 }, { characters: [{ card: V.c1, don: 1 }] });
    expect(hand(h, 'p1')).toHaveLength(1); // 5 + 2 + 1 = 8
    const i = start({ active: 5, rested: 1 }, { characters: [{ card: V.c1, don: 1 }] });
    expect(hand(i, 'p1')).toHaveLength(0); // 7
  });

  it('only DON!! on your own field count', () => {
    const g = mk(
      { hand: [ID], costArea: { active: 5, rested: 0 } },
      { costArea: { active: 10, rested: 0 } },
    );
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(0);
  });
});
