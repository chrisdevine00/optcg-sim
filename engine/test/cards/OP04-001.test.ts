/** OP04-001 Nefeltari Vivi (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, V, don } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP04-001';
const AB = 'activate';
const rush = (g: ReturnType<typeof mk>, card: string) =>
  g.card(g.find('p1', 'characters', card)).keywords.includes('Rush' as never);
const start = (extra: object = {}) =>
  mk({ leader: ID, characters: [V.c3, V.c1], deck: [V.c2, V.c4], hand: [], ...extra });

describe('OP04-001 Nefeltari Vivi', () => {
  it('[Activate: Main] [Once Per Turn] (2): draws 1 and gives up to 1 of your Characters [Rush] this turn', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(rush(g, V.c3)).toBe(true);
    expect(rush(g, V.c1)).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 8, rested: 2 });
  });

  it('"up to 1": the draw happens even if no Character is chosen', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(rush(g, V.c3)).toBe(false);
  });

  it('only your Characters can be chosen (not a Leader, not the opponent)', () => {
    const g = mk({ leader: ID, characters: [V.c3] }, { characters: [V.c4] });
    activate(g, g.leader('p1'), AB);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
  });

  it('once per turn, and not with fewer than 2 active DON!!', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    none(g);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
    const h = start({ costArea: { active: 1, rested: 0 } });
    expect(offeredAb(h, h.leader('p1'), AB)).toBe(false);
    expect(dec(h)?.kind).toBe('main');
  });

  it('R1: this Leader cannot attack', () => {
    const g = start();
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === g.leader('p1'))).toBe(false);
  });
});
