/** OP06-020 Hody Jones (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP06-020';
const AB = 'activate';
const IKAROS = 'OP06-024';

const start = (theirs: string[] = [V.c3, V.c4], p2extra: object = {}) =>
  mk({ leader: ID }, { characters: theirs, costArea: { active: 3, rested: 0 }, ...p2extra });

describe('OP06-020 Hody Jones', () => {
  it('[Activate: Main] rest this Leader: rest up to 1 opponent Character with cost 3 or less', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
  });

  it("or up to 1 of the opponent's DON!! cards", () => {
    const g = start([V.c4]);
    activate(g, g.leader('p1'), AB);
    const donPicks = g.legal().filter((a) => a.type === 'pick' && typeof a.choice === 'object');
    expect(donPicks.length).toBeGreaterThan(0);
    g.act(donPicks[0]!);
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
  });

  it('then you cannot add Life cards to your hand by your own effects this turn', () => {
    const g = mk({ leader: ID, hand: [IKAROS], life: [V.c1, V.c1, V.c1] }, { characters: [V.c3] });
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    g.act({ type: 'playCard', card: g.find('p1', 'hand', IKAROS) });
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.life('p1')).toBe(3);
  });

  it('the restriction applies even when nothing was rested', () => {
    const g = mk({ leader: ID, hand: [IKAROS], life: [V.c1, V.c1] });
    activate(g, g.leader('p1'), AB);
    if (dec(g)?.kind === 'choose') none(g);
    g.act({ type: 'playCard', card: g.find('p1', 'hand', IKAROS) });
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.life('p1')).toBe(2);
  });

  it('the Leader is rested as the cost: it is not offered again, nor when already rested', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    none(g);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
    const h = mk({ leader: { card: ID, rested: true } });
    expect(offeredAb(h, h.leader('p1'), AB)).toBe(false);
  });
});
