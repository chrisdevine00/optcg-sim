/** OP01-014 Jinbe. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, V } from './helpers.ts';
import { canPick, p2Attacks } from './helpers-a09g1.ts';
import { finishBattle } from './helpers-w4sb.ts';

const ID = 'OP01-014';
const RED2 = 'OP01-012'; // red, cost 2
const RED3 = 'OP01-023'; // red, cost 3
const PURPLE1 = V.c1;
const start = (don: number, handCards: string[] = [RED2, RED3, PURPLE1]) => {
  const g = p2Attacks(
    { leader: 'ST01-001', characters: [{ card: ID, don }], hand: handCards },
    V.c4,
  );
  g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
  return g;
};

describe('OP01-014 Jinbe', () => {
  it('[Blocker]: can block', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c4);
    expect(
      g.isLegal({ type: 'block', blocker: g.find('p1', 'characters', ID), player: 'p1' }),
    ).toBe(true);
  });

  it('[DON!! x1] [On Block]: plays up to 1 red Character with a cost of 2 or less from your hand', () => {
    const g = start(1);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'hand', RED2))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', RED3))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', PURPLE1))).toBe(false);
    pick(g, [g.find('p1', 'hand', RED2)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(RED2);
    expect(hand(g, 'p1')).not.toContain(RED2);
  });

  it('without a DON!! given there is no [On Block] effect', () => {
    const g = start(0);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('"up to 1": may play nothing', () => {
    const g = start(1);
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    finishBattle(g);
  });

  it('QA-OP01 Q9: with nothing to play the [Blocker] works and the effect does nothing', () => {
    const g = start(1, [PURPLE1]);
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(hand(g, 'p1')).toEqual([PURPLE1]);
  });

  it('QA-OP01 Q10: with 5 Characters the played Character forces a rule trash of one of them', () => {
    const g = p2Attacks(
      {
        leader: 'ST01-001',
        characters: [{ card: ID, don: 1 }, V.c1, V.c1, V.c1, V.c1],
        hand: [RED2],
      },
      V.c4,
    );
    g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
    pick(g, [g.find('p1', 'hand', RED2)]);
    expect(dec(g)?.kind).toBe('choose'); // which Character to trash
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(RED2);
    expect(g.zone('p1', 'characters')).toHaveLength(5);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
  });
});
