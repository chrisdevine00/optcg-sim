/**
 * OP02-035 Trafalgar Law (Green Character, cost 2, 3000, Counter +1000, {FILM}/{Heart Pirates}/
 * {Supernovas}).
 * "[Activate:Main] (1) (You may rest the specified number of DON!! cards in your cost area.) You
 * may return this Character to the owner's hand: Play up to 1 Character with a cost of 3 from your
 * hand."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  choose,
  chooseNone,
  decision,
  dbg,
  don,
  GR,
  inZone,
  kind,
  MK,
  N,
  offeredIds,
  pos,
  WB2,
} from './helpers-op02-ind-g2.ts';

const L = 'OP02-035';
const law = (hand: string[], extra: object = {}) =>
  pos({ characters: [L], hand, costArea: { active: 10, rested: 0 }, ...extra }, {});
const lawId = (g: ReturnType<typeof law>) => at(g, 'p1', 'characters', L);

describe('OP02-035 Trafalgar Law', () => {
  it('returns Law to hand, rests 1 DON!!, and plays a cost-3 Character from hand', () => {
    const g = law([N.c3]);
    activate(g, lawId(g));
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', N.c3)]);
    expect(inZone(g, 'p1', 'characters', N.c3)).toBe(true);
    expect(inZone(g, 'p1', 'characters', L)).toBe(false);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([L]);
    expect(don(g, 'p1')).toEqual({ active: 9, rested: 1 });
  });

  it('"a cost of 3": cost 2 and cost 4 Characters in hand are not offered', () => {
    const g = law([N.c2, N.c3, N.c4]);
    activate(g, lawId(g));
    expect(offeredIds(g)).toEqual([N.c3]);
  });

  it('a cost of exactly 3 is needed: a cost-1 Character is not playable', () => {
    const g = law([N.c1]);
    activate(g, lawId(g));
    if (kind(g) === 'choose') expect(offeredIds(g)).not.toContain(N.c1);
    expect(inZone(g, 'p1', 'characters', N.c1)).toBe(false);
  });

  it('only Character cards: a cost-3 Event in hand is not offered', () => {
    const g = law([GR.filmEvent, N.c3]);
    activate(g, lawId(g));
    expect(offeredIds(g)).toEqual([N.c3]);
  });

  it('"up to 1": may play nothing (Law is still returned to hand)', () => {
    const g = law([N.c3]);
    activate(g, lawId(g));
    chooseNone(g);
    expect(inZone(g, 'p1', 'characters', L)).toBe(false);
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([L, N.c3].sort());
  });

  it('with no cost-3 Character in hand, the cost can still be paid: Law returns to hand', () => {
    const g = law([N.c4]);
    const id = lawId(g);
    expect(canActivate(g, id)).toBe(true);
    activate(g, id);
    if (kind(g) === 'choose') chooseNone(g);
    expect(inZone(g, 'p1', 'characters', L)).toBe(false);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(L);
    expect(decision(g)?.kind, dbg(g)).toBe('main');
  });

  it('needs 1 active DON!! for the (1) cost', () => {
    const g = law([N.c3], { costArea: { active: 0, rested: 10 } });
    expect(canActivate(g, lawId(g))).toBe(false);
  });

  it('Law is returned before the play: with 5 Characters on the field there is room for the new one', () => {
    const g = law([N.c3], { characters: [L, N.c1, N.c2, N.c4, N.c5] });
    activate(g, lawId(g));
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', N.c3)]);
    expect(g.zone('p1', 'characters')).toHaveLength(5);
    expect(inZone(g, 'p1', 'characters', N.c3)).toBe(true);
  });

  it('the Character played this way gets its [On Play]: Nico Robin plays a cost-2 {FILM} Character', () => {
    const g = law(['OP02-037', GR.jinbe2]);
    activate(g, lawId(g));
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', 'OP02-037')]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', GR.jinbe2)]);
    expect(inZone(g, 'p1', 'characters', GR.jinbe2)).toBe(true);
  });

  it('the Character is played without paying its cost (only the 1 DON!! of the ability is rested)', () => {
    const g = law([WB2.marco3]);
    activate(g, lawId(g));
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', WB2.marco3)]);
    expect(don(g, 'p1').rested).toBe(1);
  });

  it('a [Minks] cost-3 Character is a legal pick too (any colour, any type)', () => {
    const g = law([MK.pekoms3]);
    activate(g, lawId(g));
    expect(offeredIds(g)).toEqual([MK.pekoms3]);
  });
});
