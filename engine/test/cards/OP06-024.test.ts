/** OP06-024 Ikaros Much. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP06-024';
const NFP = 'OP06-020'; // {New Fish-Man Pirates} Leader
const FISH2 = 'ST03-006'; // {Fish-Man}, cost 2
const FISH4 = 'OP07-027'; // {Fish-Man}, cost 4
const FISH5 = 'OP14-055'; // {Fish-Man}, cost 5
const HYOUZOU = 'OP06-034'; // {Merfolk} by the official erratum (owner, 2026-12-21), cost 4

const start = (h: string[], leader = NFP) => {
  const g = mk({ leader, hand: [ID, ...h], life: [V.c1, V.c2, V.c3] });
  play(g, ID);
  return g;
};

describe('OP06-024 Ikaros Much', () => {
  it('[On Play] with a {New Fish-Man Pirates} Leader: play a {Fish-Man} Character with cost 4 or less from your hand, then add 1 Life card to your hand', () => {
    const g = start([FISH4, V.c1]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', FISH4)]);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([FISH4, ID].sort());
    expect(g.life('p1')).toBe(2);
    expect(hand(g, 'p1').sort()).toEqual([V.c1, V.c1].sort()); // the old card and the Life card (both V.c1)
  });

  it('only a {Fish-Man} Character with cost 4 or less is offered (not cost 5, not another type)', () => {
    const g = start([FISH2, FISH5, V.c1]);
    expect(canPick(g, g.find('p1', 'hand', FISH2))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', FISH5))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
  });

  it('[Hyouzou] cannot be played by this effect: he is {Merfolk}, not {Fish-Man} (QA-OP06 Q10, erratum)', () => {
    const g = start([HYOUZOU, FISH2]);
    expect(canPick(g, g.find('p1', 'hand', HYOUZOU))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', FISH2))).toBe(true);
  });

  it('the Life card is added even when nothing was played (QA-OP06 Q11)', () => {
    const g = start([FISH2]);
    none(g);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(hand(g, 'p1')).toContain(V.c1);
  });

  it('with another Leader nothing happens at all (no play, no Life card)', () => {
    const g = start([FISH2], 'ST01-001');
    if (dec(g)?.kind === 'choose') none(g);
    expectDecision(g, 'main', 'p1');
    expect(g.life('p1')).toBe(3);
    expect(hand(g, 'p1')).toEqual([FISH2]);
  });
});
