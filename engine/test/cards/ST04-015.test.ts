/** ST04-015 Brachio Bomber. QA-ST01-04 Q63 (ledger number; see the scripting doc). */
import { describe, expect, it } from 'vitest';
import { addMost } from './helpers-a10g3.ts';
import { canPick, don, mk, none, p2Attacks, pick, play, toLife, V } from './helpers-st0109g3.ts';

const ID = 'ST04-015';
const start = (active = 8) =>
  mk({ hand: [ID], costArea: { active, rested: 0 } }, { characters: [V.c5, V.c6, V.c7] });

describe('ST04-015 Brachio Bomber', () => {
  it('[Main] K.O.s up to 1 Character with a cost of 6 or less, then adds 1 DON!! as active', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    addMost(g);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c5, V.c7]);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 6, deck: 1 });
  });

  it('"then" is sequential: with nothing K.O.\'d the DON!! is still added', () => {
    const g = start();
    play(g, ID);
    none(g);
    addMost(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('with an empty DON!! deck the K.O. still happens and nothing is added', () => {
    const g = start(10);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(don(g, 'p1').deck).toBe(0);
  });

  it('[Trigger] adds 1 DON!! as active (no K.O.)', () => {
    const g = p2Attacks(
      { life: [ID, V.c1, V.c1], costArea: { active: 8, rested: 0 } },
      { characters: ['OP01-103', V.c5] },
    );
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 9, deck: 1 });
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
