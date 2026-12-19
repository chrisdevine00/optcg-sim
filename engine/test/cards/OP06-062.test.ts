/** OP06-062 Vinsmoke Judge. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, none, payDon, pick, play } from './helpers.ts';
import { activate, canPick, mkGerma, offeredAb, V } from './helpers-op06g3.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'OP06-062';
/** {GERMA 66} Characters of 4000 power or less: Ichiji 4000, Niji 3000, Yonji 2000, Reiju 2000. */
const NIJI = 'OP06-064';
const YONJI = 'OP06-066';
const REIJU = 'OP06-068';
const ICHIJI = 'OP06-060';
const BIG_NIJI = 'OP06-065'; // 6000
const start = (trash: string[], hand: string[] = [ID, V.c1, V.c2]) =>
  mkGerma({ hand, trash }, { costArea: { active: 5, rested: 0 } });
const run = (g: TestGame) => {
  play(g, ID);
  accept(g);
  payDon(g);
};
const trashed = (g: TestGame) => g.zone('p1', 'trash').map((c) => c.card);

describe('OP06-062 Vinsmoke Judge', () => {
  it('[On Play] DON!! -1, trash 2: plays up to 4 {GERMA 66} Characters with different names and 4000 power or less', () => {
    const g = start([NIJI, YONJI, REIJU, ICHIJI]);
    run(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(don(g, 'p1').deck).toBe(1);
    pick(
      g,
      [NIJI, YONJI, REIJU, ICHIJI].map((c) => g.find('p1', 'trash', c)),
    );
    for (const c of [NIJI, YONJI, REIJU, ICHIJI])
      expect(g.find('p1', 'characters', c)).toBeTruthy();
    expect(trashed(g).sort()).toEqual([V.c1, V.c2].sort());
  });

  it('different card names: of two copies only one can be played, and the 5000-plus and non-GERMA 66 cards are not candidates', () => {
    const g = start([YONJI, YONJI, BIG_NIJI, V.c1]);
    run(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    const [y0, y1] = [g.find('p1', 'trash', YONJI, 0), g.find('p1', 'trash', YONJI, 1)];
    expect(canPick(g, g.find('p1', 'trash', BIG_NIJI))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false);
    expect(canPick(g, y0) && canPick(g, y1)).toBe(true);
    pick(g, [y0]);
    expect(g.find('p1', 'characters', YONJI)).toBe(y0);
    expect(trashed(g).filter((c) => c === YONJI)).toHaveLength(1);
  });

  it('"up to": may play none, the costs are already paid', () => {
    const g = start([NIJI]);
    run(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    none(g);
    expect(don(g, 'p1').deck).toBe(1);
    expect(trashed(g)).toContain(NIJI);
  });

  it('"You may": declining pays nothing and plays nothing', () => {
    const g = start([NIJI]);
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(0);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    expect(trashed(g)).toEqual([NIJI]);
  });

  it('the 2-card trash cost cannot be paid with fewer than 2 other cards in hand: the effect cannot be used', () => {
    const g = start([NIJI], [ID, V.c1]);
    play(g, ID);
    expect(dec(g)?.prompt).toContain("can't pay");
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
  });

  it('[Activate: Main] [Once Per Turn] DON!! -1: rests up to 1 opponent DON!!', () => {
    const g = mkGerma({ characters: [ID] }, { costArea: { active: 5, rested: 0 } });
    const j = g.find('p1', 'characters', ID);
    expect(offeredAb(g, j, 'rest-don')).toBe(true);
    activate(g, j, 'rest-don');
    g.act({ type: 'pick', choice: { from: 'costActive' } });
    expect(don(g, 'p2')).toMatchObject({ active: 4, rested: 1 });
    expect(don(g, 'p1').deck).toBe(1);
    expect(offeredAb(g, j, 'rest-don')).toBe(false);
  });
});
