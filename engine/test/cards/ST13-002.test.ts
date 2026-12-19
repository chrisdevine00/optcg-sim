/** ST13-002 Portgas.D.Ace (Leader). */
import { describe, expect, it } from 'vitest';
import { project } from '@optcg/engine';
import { activate, dec, mk, none, offeredAb, times, trash, V } from './helpers-a09g4.ts';
import { expectMain } from './helpers-a09g4.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'ST13-002';
const BLUE = 'OP02-060';
const up = (card: string) => ({ card, faceUp: true });
const start = (p1: object = {}, donGiven = 2) =>
  mk({ leader: { card: ID, don: donGiven }, costArea: { active: 5, rested: 0 }, ...p1 }, {}, ID);
const faces = (g: TestGame) => g.zone('p1', 'life').map((c) => [c.card, c.faceUp]);

describe('ST13-002 Portgas.D.Ace', () => {
  it('[Activate: Main] adds a cost-5 Character from the top 5 to the top of your Life face-up; the rest go to the bottom', () => {
    const g = start({ deck: [V.c1, V.c5, V.c2, V.c3, V.c4, ...times(5, BLUE)] });
    activate(g, g.leader('p1'), 'activate');
    g.act({ type: 'pick', choice: g.find('p1', 'deck', V.c5) });
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expectMain(g);
    expect(g.zone('p1', 'life')[0]).toMatchObject({ card: V.c5, faceUp: true });
    expect(g.life('p1')).toBe(4);
    expect(JSON.stringify((project(g.state, 'p2') as { zones: unknown }).zones)).toContain(V.c5);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-4)
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c1, V.c2, V.c3, V.c4].sort());
  });

  it('a cost-4 or cost-6 Character is not eligible; taking none adds nothing', () => {
    const g = start({ deck: [V.c4, V.c6, V.c1, V.c2, V.c3, ...times(5, BLUE)] });
    activate(g, g.leader('p1'), 'activate');
    expect(g.legal().some((a) => a.type === 'pick' && typeof a.choice === 'string')).toBe(false);
    none(g);
    expectMain(g);
    expect(g.life('p1')).toBe(3);
  });

  it('[DON!! x2] and [Once Per Turn]', () => {
    const one = start({}, 1);
    expect(offeredAb(one, one.leader('p1'), 'activate')).toBe(false);
    const g = start({ deck: [V.c1, V.c2, V.c3, V.c4, V.c6, ...times(5, BLUE)] });
    activate(g, g.leader('p1'), 'activate');
    none(g);
    expectMain(g);
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
  });

  it('QA-ST13 Q2: [End of Your Turn] trashes every face-up Life card, those placed by other effects too; face-down ones stay', () => {
    const g = start({ life: [up(V.c1), V.c2, up(V.c3)] });
    g.act({ type: 'endTurn' });
    expect(trash(g, 'p1').sort()).toEqual([V.c1, V.c3].sort());
    expect(faces(g)).toEqual([[V.c2, false]]);
  });

  it('the card added face-up by the [Activate: Main] is trashed at the end of the turn', () => {
    const g = start({ deck: [V.c5, V.c1, V.c2, V.c3, V.c4, ...times(5, BLUE)] });
    activate(g, g.leader('p1'), 'activate');
    g.act({ type: 'pick', choice: g.find('p1', 'deck', V.c5) });
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expectMain(g);
    g.act({ type: 'endTurn' });
    expect(trash(g, 'p1')).toEqual([V.c5]);
    expect(g.life('p1')).toBe(3);
  });

  it('with no face-up Life card the [End of Your Turn] trashes nothing', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(3);
  });
});
