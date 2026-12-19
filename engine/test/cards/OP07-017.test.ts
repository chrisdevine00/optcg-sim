/** OP07-017 Dragon Breath. */
import { describe, expect, it } from 'vitest';
import {
  at,
  choices,
  expectDecision,
  mk,
  none,
  pick,
  play,
  STAGE1,
  STAGE2,
  trigGame,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-017';
const start = (p2: Record<string, unknown> = {}) => {
  const g = mk({ hand: [ID] }, { characters: [V.c1, V.c3], stage: STAGE1, ...p2 });
  play(g, ID);
  return g;
};

describe('OP07-017 Dragon Breath', () => {
  it('[Main]: K.O.s an opposing Character with 3000 power or less and an opposing Stage with a cost of 1 or less', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', V.c1)]); // the 5000-power one is out
    pick(g, [at(g, 'p2', 'characters', V.c1)]);
    expect(choices(g)).toEqual([g.find('p2', 'stage', STAGE1)]);
    pick(g, [g.find('p2', 'stage', STAGE1)]);
    expect(
      g
        .zone('p2', 'trash')
        .map((c) => c.card)
        .sort(),
    ).toEqual([STAGE1, V.c1].sort());
    expect(g.zone('p2', 'stage')).toHaveLength(0);
  });

  it('either part alone is fine (QA-OP07 Q7)', () => {
    const g = start();
    none(g);
    pick(g, [g.find('p2', 'stage', STAGE1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(g.zone('p2', 'stage')).toHaveLength(0);
    const h = start();
    pick(h, [at(h, 'p2', 'characters', V.c1)]);
    none(h);
    expect(h.zone('p2', 'stage')).toHaveLength(1);
    expect(h.zone('p2', 'characters')).toHaveLength(1);
  });

  it('a Stage with a cost of 2 is not a candidate', () => {
    const g = start({ stage: STAGE2 });
    pick(g, [at(g, 'p2', 'characters', V.c1)]);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'stage')).toHaveLength(1);
  });

  it('does not touch your own Stage or Characters', () => {
    const g = mk({ hand: [ID], characters: [V.c1], stage: STAGE1 }, { characters: [V.c3] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(g.zone('p1', 'stage')).toHaveLength(1);
  });

  it("[Trigger]: activates this card's [Main] effect", () => {
    const g = trigGame(ID, {}, [V.c1]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [at(g, 'p2', 'characters', V.c1)]);
    // No opposing Stage, so no second prompt.
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c1]);
  });
});
