/** OP06-064 Vinsmoke Niji (cost 3). */
import { describe, expect, it } from 'vitest';
import { dec, don, none, pick } from './helpers.ts';
import { activate, canPick, dn, mk, mkGerma, offeredAb, V } from './helpers-op06g3.ts';

const ID = 'OP06-064';
const AB = 'swap';
const NIJI5 = 'OP11-045'; // [Vinsmoke Niji], cost 5, vanilla
const start = (p1: object = {}) => mkGerma({ characters: [ID], ...p1 }, {});

describe('OP06-064 Vinsmoke Niji', () => {
  it('[Activate: Main] DON!! -1, trash this: with a {GERMA 66} Leader plays [Vinsmoke Niji] with a cost of 5 from the hand', () => {
    const g = start({ hand: [NIJI5, V.c5] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(don(g, 'p1').deck).toBe(1);
    expect(g.find('p1', 'trash', ID)).toBeTruthy();
    expect(canPick(g, g.find('p1', 'hand', V.c5))).toBe(false);
    pick(g, [g.find('p1', 'hand', NIJI5)]);
    expect(g.find('p1', 'characters', NIJI5)).toBeTruthy();
  });

  it('plays it from the trash too; a cost-3 [Vinsmoke Niji] (this card, in the trash) is not a candidate', () => {
    const g = start({ trash: [NIJI5] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p1', 'trash', ID))).toBe(false);
    pick(g, [g.find('p1', 'trash', NIJI5)]);
    expect(g.find('p1', 'characters', NIJI5)).toBeTruthy();
  });

  it('with another Leader the costs are still paid but nothing is played (the If is after the colon)', () => {
    const g = mk({ characters: [ID], hand: [NIJI5] }, {});
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(dec(g)?.kind).toBe('main');
    expect(g.find('p1', 'trash', ID)).toBeTruthy();
    expect(g.find('p1', 'hand', NIJI5)).toBeTruthy();
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('"up to 1": may play nothing', () => {
    const g = start({ hand: [NIJI5] });
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.find('p1', 'hand', NIJI5)).toBeTruthy();
  });

  it('needs a DON!! to return: not offered with none on the field', () => {
    const g = start({ costArea: dn(0), donDeck: 10 });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
