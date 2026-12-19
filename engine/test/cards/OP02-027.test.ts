/** OP02-027 Inuarashi. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { mk, RED } from './helpers-op08g2.ts';
import { ids, koByEffect } from './helpers-op14g4.ts';
import { V } from './helpers.ts';

const ID = 'OP02-027';

describe('OP02-027 Inuarashi', () => {
  it("with all DON!! rested it is not K.O.'d by an opponent's effect (Q26)", () => {
    const g = mk(RED, { characters: [ID], costArea: { active: 0, rested: 5 } });
    koByEffect(g, 'p1', ID);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it("with 1 active DON!! it can be K.O.'d", () => {
    const g = mk(RED, { characters: [ID], costArea: { active: 1, rested: 4 } });
    koByEffect(g, 'p1', ID);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('a DON!! card given to a Character breaks the condition (Q27)', () => {
    const g = mk(RED, {
      characters: [ID, { card: V.c1, don: 1 }],
      costArea: { active: 0, rested: 4 },
    });
    koByEffect(g, 'p1', ID);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c1]);
  });

  it('a DON!! card given to Inuarashi itself breaks it too', () => {
    const g = mk(RED, { characters: [{ card: ID, don: 1 }], costArea: { active: 0, rested: 4 } });
    koByEffect(g, 'p1', ID);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('with no DON!! on the field at all the condition holds (reading R8)', () => {
    const g = mk(RED, { characters: [ID], costArea: { active: 0, rested: 0 } });
    koByEffect(g, 'p1', ID);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it("only the opponent's effects are stopped: your own effect still K.O.s it", () => {
    const g = mk(RED, { characters: [ID], costArea: { active: 0, rested: 5 } });
    g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', ID), by: 'p1' }).state;
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
