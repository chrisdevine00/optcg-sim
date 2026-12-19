/** OP06-079 Kingdom of GERMA (Stage). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick } from './helpers.ts';
import { activate, canPick, mk, offeredAb, V } from './helpers-op06g3.ts';
import { cardsOf, finishOrder } from './helpers-luffyace.ts';

const ID = 'OP06-079';
const AB = 'activate';
const NIJI = 'OP06-064'; // {GERMA 66}
const SORA = 'OP06-063'; // {Kingdom of GERMA}
// Top 3: a vanilla, a {GERMA 66} Character, a {Kingdom of GERMA} Character; 4th: {GERMA 66}.
const deck = [V.c1, NIJI, SORA, 'OP06-066'];
const start = (extra: object = {}) => mk({ stage: ID, hand: [V.c2], deck, ...extra }, {});

describe('OP06-079 Kingdom of GERMA', () => {
  it('[Activate: Main] trash 1 card and rest this Stage: look at 3, add up to 1 card with a type including "GERMA", the rest at the bottom', () => {
    const g = start();
    activate(g, g.find('p1', 'stage', ID), AB);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c2]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', NIJI)) && canPick(g, g.find('p1', 'deck', SORA))).toBe(
      true,
    );
    pick(g, [g.find('p1', 'deck', SORA)]);
    expect(hand(g, 'p1')).toEqual([SORA]);
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after[0]).toBe('OP06-066'); // the 4th card was not looked at
    expect([...after.slice(1)].sort()).toEqual([V.c1, NIJI].sort());
  });

  it('only the top 3 are looked at', () => {
    const g = start({ deck: [V.c1, V.c3, V.c4, NIJI] });
    activate(g, g.find('p1', 'stage', ID), AB);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p1', 'deck', NIJI))).toBe(false);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('may take nothing; the costs are already paid', () => {
    const g = start();
    activate(g, g.find('p1', 'stage', ID), AB);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
  });

  it('not offered with an empty hand (the trash cost cannot be paid)', () => {
    const g = start({ hand: [] });
    expect(offeredAb(g, g.find('p1', 'stage', ID), AB)).toBe(false);
  });

  it('not offered while the Stage is rested (the rest cost cannot be paid)', () => {
    const g = start({ stage: { card: ID, rested: true } });
    expect(offeredAb(g, g.find('p1', 'stage', ID), AB)).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });
});
