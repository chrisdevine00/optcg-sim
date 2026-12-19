/** OP05-032 Pica. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  endCounter,
  passBlock,
  cardsIn,
  dec,
  decline,
  don,
  expectDecision,
  isRested,
  koBy,
  mk,
  OPP,
  pick,
  pickIf,
  plantOpponentEffect,
  rested,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-032';
const SECOND_PICA = ID; // the same name (a copy of Pica)
const koAll = { ko: { from: 'characters', owner: 'opponent' } };

describe('OP05-032 Pica', () => {
  it('[End of Your Turn] (1): rest 1 DON!!: sets this Character as active', () => {
    const g = mk({ characters: [rested(ID)] });
    g.act({ type: 'endTurn' });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
  });

  it('[End of Your Turn] may be declined: Pica stays rested and no DON!! is paid', () => {
    const g = mk({ characters: [rested(ID)] });
    g.act({ type: 'endTurn' });
    decline(g);
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(true);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it("[Once Per Turn] if Pica would be K.O.'d, you may rest up to 1 Character with a cost of 3 or more other than [Pica] instead", () => {
    const g = mk({ characters: [ID, V.c3, V.c2] });
    koBy(g, 'p1', ID, 'p2');
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pickIf(g, [at(g, 'p1', 'characters', V.c3)]);
    expect(cardsIn(g, 'p1', 'characters')).toContain(ID);
    expect(isRested(g, at(g, 'p1', 'characters', V.c3))).toBe(true);
    expect(isRested(g, at(g, 'p1', 'characters', V.c2))).toBe(false); // cost 2 is not eligible
    expect(cardsIn(g, 'p1', 'trash')).toEqual([]);
  });

  it('may be declined: Pica is K.O.ed and the other Character stays active', () => {
    const g = mk({ characters: [ID, V.c3] });
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
    expect(isRested(g, at(g, 'p1', 'characters', V.c3))).toBe(false);
  });

  it('applies to a K.O. in battle too', () => {
    const g = mk({ characters: [rested(ID), V.c3] }, { characters: [V.c7] }, OPP);
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', ID),
    });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pickIf(g, [at(g, 'p1', 'characters', V.c3)]);
    expect(cardsIn(g, 'p1', 'characters')).toContain(ID);
    expect(isRested(g, at(g, 'p1', 'characters', V.c3))).toBe(true);
  });

  it('Q17: a Character K.O.ed at the same time as Pica may be the one rested; Pica stays', () => {
    const g = mk({ characters: [ID, V.c3] }, {}, OPP);
    const other = at(g, 'p1', 'characters', V.c3);
    plantOpponentEffect(g, koAll);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pickIf(g, [other]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([V.c3]); // the rested Character is still K.O.ed
  });

  it('is Once Per Turn: a second K.O. of Pica the same turn is not replaced', () => {
    const g = mk({ characters: [ID, V.c3, V.c4] });
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    pickIf(g, [at(g, 'p1', 'characters', V.c3)]);
    koBy(g, 'p1', ID, 'p2');
    expect(dec(g)?.kind).toBe('main');
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('must not be offered with no active Character of cost 3 or more other than [Pica]', () => {
    for (const board of [
      [ID, V.c2],
      [ID, rested(V.c3)],
      [ID, SECOND_PICA],
    ]) {
      const g = mk({ characters: board });
      koBy(g, 'p1', ID, 'p2');
      expect(dec(g)?.kind).toBe('main');
      expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
    }
  });
});
