/** OP07-042 Gecko Moria. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, expectDecision, pick, trash, V } from './helpers.ts';
import { plantOpponentEffect } from './helpers-rgl-penel.ts';
import { ids, mk, OPP, RED_L } from './helpers-op07g3.ts';

const ID = 'OP07-042';
const koMoria = (g: ReturnType<typeof mk>) =>
  plantOpponentEffect(g, {
    ko: { from: 'characters', owner: 'opponent', filter: { name: 'Gecko Moria' } },
  });
const start = (characters: string[] = [ID, V.c3], leader?: string) =>
  mk({ ...(leader ? { leader } : {}), characters }, {}, OPP);

describe('OP07-042 Gecko Moria', () => {
  it("with a Warlord Leader, if removed by an opponent's effect, places 1 of your other Characters at the bottom of your deck instead", () => {
    const g = start();
    koMoria(g);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c3);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('may be declined: Moria is K.O.d and the other Character stays', () => {
    const g = start();
    koMoria(g);
    decline(g);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c3]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('the Character placed must be someone other than a [Gecko Moria]: with Moria alone (or with another [Gecko Moria]) it is not offered (QA-OP07 Q15)', () => {
    const g = start([ID]);
    koMoria(g);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(trash(g, 'p1')).toEqual([ID]);
    const h = start([ID, 'OP02-054']);
    koMoria(h);
    expect(h.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(trash(h, 'p1').sort()).toEqual(['OP02-054', ID].sort());
  });

  it('needs a Warlord Leader: with another Leader Moria is simply removed', () => {
    const g = start([ID, V.c3], RED_L);
    koMoria(g);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('[Once Per Turn]: a second removal in the same turn is not replaced', () => {
    const g = start([ID, V.c3, V.c4]);
    koMoria(g);
    accept(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'characters', V.c3)]);
    koMoria(g);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
