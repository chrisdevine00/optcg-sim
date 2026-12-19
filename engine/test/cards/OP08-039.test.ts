/** OP08-039 Zou. */
import { describe, expect, it } from 'vitest';
import { don, none, pick, setMost, V } from './helpers.ts';
import {
  activate,
  canPick,
  choose,
  kind,
  M1,
  mk,
  MINKS_L,
  offeredAb,
  RED,
  rested,
} from './helpers-op08g2.ts';

const ID = 'OP08-039';

describe('OP08-039 Zou', () => {
  it('[Activate: Main] rest this Stage: with a {Minks} Leader, set up to 1 of your DON!! as active', () => {
    const g = mk(MINKS_L, { stage: ID, costArea: { active: 1, rested: 3 } });
    activate(g, g.find('p1', 'stage', ID), 'activate');
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    setMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 2 });
  });

  it('without a {Minks} Leader the Stage is rested and nothing is set', () => {
    const g = mk(RED, { stage: ID, costArea: { active: 1, rested: 3 } });
    activate(g, g.find('p1', 'stage', ID), 'activate');
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 3 });
  });

  it('cannot be activated while the Stage is rested', () => {
    const g = mk(MINKS_L, { stage: rested(ID) as unknown as string });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });

  it('[End of Your Turn]: set up to 1 of your {Minks} Characters as active, with no Leader condition (QA-OP08 Q7)', () => {
    const g = mk(RED, { stage: ID, characters: [rested(M1), rested(V.c1)] });
    g.act({ type: 'endTurn' });
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    choose(g, g.find('p1', 'characters', M1));
    expect(g.card(g.find('p1', 'characters', M1)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(true);
  });

  it('"up to 1": may set nobody; a rested Stage still triggers it', () => {
    const g = mk(RED, { stage: rested(ID) as unknown as string, characters: [rested(M1)] });
    g.act({ type: 'endTurn' });
    expect(kind(g)).toBe('choose');
    none(g);
    expect(g.card(g.find('p1', 'characters', M1)).rested).toBe(true);
    void pick;
  });
});
