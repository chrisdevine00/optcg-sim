/** OP07-002 Ain. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { dec, pick, play } from './helpers.ts';
import { boost, canPick, game, mk, PLAIN_BLUE, V } from './helpers-op07g1.ts';

const ID = 'OP07-002';

const start = () =>
  mk({ hand: [ID], costArea: { active: 10, rested: 0 } }, { characters: [V.c3, V.c7] });

describe('OP07-002 Ain', () => {
  it("[On Play] sets the power of up to 1 of your opponent's Characters to 0 during this turn", () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false); // Characters only
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(0);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('buffs on the Character do not survive (it is lowered by its current power); a later buff counts (QA-OP07 Q4)', () => {
    const g = start();
    const c7 = g.find('p2', 'characters', V.c7);
    boost(g, c7, 2000); // 11000
    play(g, ID);
    pick(g, [c7]);
    expect(g.power(c7)).toBe(0);
    boost(g, c7, 1000);
    expect(g.power(c7)).toBe(1000);
  });

  it('lasts this turn only (QA-OP07 Q5): the power is back on the next turn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(9000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = start();
    play(g, ID);
    g.act({ type: 'done' });
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(9000);
    expect(dec(g)?.kind).toBe('main');
  });

  it('does nothing when the opponent has no Character (no prompt)', () => {
    const g = game(
      { leader: 'ST01-001', hand: [ID], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
  });

  it('QA-OP07 Q5: a buff that lasts into the next turn is back after the this-turn 0 ends', () => {
    const g = start();
    const c7 = g.find('p2', 'characters', V.c7);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'power',
        target: c7,
        amount: 2000,
        duration: { kind: 'untilEndOfOpponentsNextEndPhase', player: 'p1', after: 3 },
        controller: 'p2',
      },
    }).state;
    expect(g.power(c7)).toBe(11000);
    play(g, ID);
    pick(g, [c7]);
    expect(g.power(c7)).toBe(0); // 0 during this turn
    g.act({ type: 'endTurn' });
    expect(g.power(c7)).toBe(11000); // base 9000 plus the buff during the opponent's turn
  });
});
