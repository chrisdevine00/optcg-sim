/** P-147 Miss.Valentine(Mikita). */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, V } from './helpers.ts';
import { BW4, BW5, C8, canPick, costMod, koBy, mk } from './helpers-prestg2.ts';

const ID = 'P-147';
const power = (g: ReturnType<typeof mk>, who: 'p1' | 'p2' = 'p1') =>
  g.power(g.find(who, 'characters', ID));

describe('P-147 Miss.Valentine(Mikita)', () => {
  it('with no Character of cost 0 or 8 or more she has her printed 3000', () => {
    const g = mk({ characters: [ID, V.c4] });
    expect(power(g)).toBe(3000);
  });

  it("a Character with a cost of 8 or more (either player's) gives her +2000", () => {
    const mine = mk({ characters: [ID, C8] });
    expect(power(mine)).toBe(5000);
    const theirs = mk({ characters: [ID] }, { characters: [C8] });
    expect(power(theirs)).toBe(5000);
  });

  it('a Character with a cost of 0 counts, and the +2000 is read continuously', () => {
    const g = mk({ characters: [ID, V.c1] });
    expect(power(g)).toBe(3000);
    costMod(g, 'p1', V.c1, -1);
    expect(power(g)).toBe(5000);
  });

  it('boundary: cost 7 and cost 1 do not count', () => {
    const g = mk({ characters: [ID, V.c7, V.c1] });
    expect(power(g)).toBe(3000);
  });

  it('[On K.O.]: adds up to 1 Character with a type including "Baroque Works" from the trash to the hand', () => {
    const g = mk({ characters: [ID], trash: [BW5, BW4, V.c3] });
    koBy(g, 'p1', ID, 'p2');
    expect(canPick(g, g.find('p1', 'trash', BW5))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', BW4))).toBe(true); // no cost limit
    expect(canPick(g, g.find('p1', 'trash', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'trash', BW5)]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([BW5]);
  });

  it('[On K.O.] "up to 1": may add nothing', () => {
    const g = mk({ characters: [ID], trash: [BW5] });
    koBy(g, 'p1', ID, 'p2');
    none(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('[On K.O.] with no candidate in the trash nothing happens', () => {
    const g = mk({ characters: [ID], trash: [V.c3] });
    koBy(g, 'p1', ID, 'p2');
    expect(dec(g)?.kind === 'main' || dec(g)?.kind === 'choose').toBe(true);
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });
});
