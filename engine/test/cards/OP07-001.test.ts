/** OP07-001 Monkey.D.Dragon (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick } from './helpers.ts';
import { activate, canPick, game, offeredAb, PLAIN_BLUE, V } from './helpers-op07g1.ts';

const ID = 'OP07-001';
const AB = 'give-don';

type Board = { leader?: number; a?: number; b?: number; c?: number };
const start = ({ leader = 0, a = 0, b = 0, c = 0 }: Board) =>
  game(
    {
      leader: { card: ID, don: leader },
      characters: [
        { card: V.c1, don: a },
        { card: V.c2, don: b },
        { card: V.c3, don: c },
      ],
      costArea: { active: 3, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
const dons = (g: ReturnType<typeof start>) => ({
  leader: g.card(g.leader('p1')).don,
  a: g.card(g.find('p1', 'characters', V.c1)).don,
  b: g.card(g.find('p1', 'characters', V.c2)).don,
  c: g.card(g.find('p1', 'characters', V.c3)).don,
});

describe('OP07-001 Monkey.D.Dragon (Leader)', () => {
  it('[Activate: Main] gives 2 DON!! from the Leader to 1 of your Characters', () => {
    const g = start({ leader: 2 });
    activate(g, g.leader('p1'), AB);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p1'))).toBe(false); // the receiver is a Character
    pick(g, [g.find('p1', 'characters', V.c2)]);
    while (dec(g)?.kind === 'choose') pick(g, [g.leader('p1')]);
    expect(dons(g)).toEqual({ leader: 0, a: 0, b: 2, c: 0 });
    expectDecision(g, 'main', 'p1');
  });

  it('QA-OP07 Q3: the 2 DON!! may come from two different cards', () => {
    const g = start({ a: 1, b: 1 });
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(dons(g)).toEqual({ leader: 0, a: 0, b: 0, c: 2 });
  });

  it('QA-OP07 Q2: not from the Character that receives them', () => {
    const g = start({ a: 1, b: 1 });
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    while (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(dons(g)).toEqual({ leader: 0, a: 2, b: 0, c: 0 });
  });

  it('"up to 2": fewer may be given, or none (the Once Per Turn is spent)', () => {
    const g = start({ leader: 2 });
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    pick(g, [g.leader('p1')]);
    g.act({ type: 'done' }); // decline the second DON!!
    expect(dons(g)).toEqual({ leader: 1, a: 0, b: 1, c: 0 });
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('with no DON!! given anywhere it can be activated and moves nothing; then it is spent', () => {
    const g = start({});
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(true);
    activate(g, g.leader('p1'), AB);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'characters', V.c1)]);
    while (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(dons(g)).toEqual({ leader: 0, a: 0, b: 0, c: 0 });
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('QA-OP07 Q1: the DON!! all go to one receiver, never 1 each to 2 other Characters', () => {
    const g = start({ a: 1, b: 1 });
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'characters', V.c3)]); // the single receiver
    while (dec(g)?.kind === 'choose') {
      // after the receiver is fixed, no other Character is a destination
      expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
      const src = [V.c1, V.c2].map((c) => g.find('p1', 'characters', c)).find((i) => canPick(g, i));
      if (!src) break;
      pick(g, [src]);
    }
    expect(dons(g)).toEqual({ leader: 0, a: 0, b: 0, c: 2 });
  });
});
