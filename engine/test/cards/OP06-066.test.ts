/** OP06-066 Vinsmoke Yonji (cost 2). */
import { describe, expect, it } from 'vitest';
import { dec, don, none, pick } from './helpers.ts';
import { activate, canPick, dn, mk, mkGerma, offeredAb, V } from './helpers-op06g3.ts';

const ID = 'OP06-066';
const AB = 'swap';
const YONJI4 = 'OP11-046'; // [Vinsmoke Yonji], cost 4, [Blocker], vanilla otherwise
const YONJI2 = 'OP06-066';
const start = (p1: object = {}) => mkGerma({ characters: [ID], ...p1 }, {});

describe('OP06-066 Vinsmoke Yonji', () => {
  it('[Activate: Main] DON!! -1, trash this: with a {GERMA 66} Leader plays [Vinsmoke Yonji] with a cost of 4 from the hand', () => {
    const g = start({ hand: [YONJI4, V.c4] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(don(g, 'p1').deck).toBe(1);
    expect(canPick(g, g.find('p1', 'hand', V.c4))).toBe(false);
    pick(g, [g.find('p1', 'hand', YONJI4)]);
    expect(g.find('p1', 'characters', YONJI4)).toBeTruthy();
    expect(g.find('p1', 'trash', ID)).toBeTruthy();
  });

  it('plays it from the trash too; the cost-2 Yonji in the trash (this card) is not a candidate', () => {
    const g = start({ trash: [YONJI4] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p1', 'trash', YONJI2))).toBe(false);
    pick(g, [g.find('p1', 'trash', YONJI4)]);
    expect(g.find('p1', 'characters', YONJI4)).toBeTruthy();
  });

  it('with another Leader the costs are paid and nothing is played', () => {
    const g = mk({ characters: [ID], hand: [YONJI4] }, {});
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(dec(g)?.kind).toBe('main');
    expect(g.find('p1', 'trash', ID)).toBeTruthy();
    expect(g.find('p1', 'hand', YONJI4)).toBeTruthy();
  });

  it('"up to 1": may play nothing', () => {
    const g = start({ hand: [YONJI4] });
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.find('p1', 'hand', YONJI4)).toBeTruthy();
  });

  it('needs a DON!! to return: not offered with none on the field', () => {
    const g = start({ costArea: dn(0), donDeck: 10 });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
