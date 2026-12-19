/**
 * OP06-063 Vinsmoke Sora (Character, Purple, cost 1, 0 power, Counter +2000, {The Vinsmoke
 * Family}/{Kingdom of GERMA}).
 *
 * Card text: "[On Play] You may trash 1 card from your hand: If the number of DON!! cards on your
 * field is equal to or less than the number on your opponent's field, add up to 1 [The Vinsmoke
 * Family] type Character card with 4000 power or less from your trash to your hand."
 *
 * Rules: a "you may" cost is optional (CR 8-3-1); "up to 1"; the DON!! condition counts rested
 * DON!!; only Character cards with the {The Vinsmoke Family} type and 4000 power or less qualify.
 */
import { describe, expect, it } from 'vitest';
import {
  choiceCards,
  drive,
  hand,
  kind,
  playCard,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-063';
const NIJI = 'OP06-064'; // Family, GERMA 66, cost 3, 3000
const NIJI6 = 'OP06-065'; // Family, cost 5, 6000
const ICHIJI = 'OP06-060'; // Family, cost 4, 4000
const YONJI5 = 'OP06-067'; // Family, cost 4, 5000
const COSETTE = 'OP06-072'; // {Kingdom of GERMA} only, 0 power
const BLACKBUG = 'OP06-077'; // Event, {The Vinsmoke Family}

function game(
  o: { trash?: string[]; hand?: string[]; opp?: { active: number; rested: number } } = {},
) {
  return start({
    p1: { hand: o.hand ?? [ID, V.c1, V.c2], trash: o.trash ?? [NIJI, NIJI6, ICHIJI] },
    oppDon: o.opp,
  });
}

describe('OP06-063 Vinsmoke Sora: [On Play] trash 1, then add a Family Character (4000 or less) from trash', () => {
  it('trashes 1 card and adds the chosen Character to hand', () => {
    const g = game();
    playCard(g, ID);
    drive(g, { cost: [V.c1], targets: [NIJI] });
    expect(hand(g)).toEqual([V.c2, NIJI].sort());
    expect(trash(g)).toContain(V.c1);
    expect(trash(g)).not.toContain(NIJI);
  });

  it('only a Family Character with 4000 power or less is offered: 6000 Niji is not', () => {
    const g = game({ trash: [NIJI, NIJI6, ICHIJI] });
    playCard(g, ID);
    drive(g, { cost: [V.c1], stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g).sort()).toEqual([ICHIJI, NIJI].sort());
  });

  it('4000 is allowed and 5000 is not', () => {
    const g = game({ trash: [ICHIJI, YONJI5] });
    playCard(g, ID);
    drive(g, { cost: [V.c1], stop: true });
    expect(choiceCards(g)).toEqual([ICHIJI]);
  });

  it('a non-Family Character (Cosette) and a Family Event (Black Bug) are not offered', () => {
    const g = game({ trash: [COSETTE, BLACKBUG, NIJI] });
    playCard(g, ID);
    drive(g, { cost: [V.c1], stop: true });
    expect(choiceCards(g)).toEqual([NIJI]);
  });

  it('"up to 1": only one card is added even though two qualify', () => {
    const g = game();
    playCard(g, ID);
    drive(g, { cost: [V.c1], targets: [NIJI, ICHIJI] });
    expect(hand(g).filter((c) => c === NIJI || c === ICHIJI)).toHaveLength(1);
  });

  it('"up to 1": may add nothing (the cost is still paid)', () => {
    const g = game();
    playCard(g, ID);
    drive(g, { cost: [V.c1], targets: [] });
    expect(hand(g)).toEqual([V.c2]);
    expect(trash(g)).toContain(NIJI);
  });

  it('declining the "you may" cost: no card trashed, nothing added', () => {
    const g = game();
    playCard(g, ID);
    drive(g, { accept: false });
    expect(hand(g)).toEqual([V.c1, V.c2].sort());
    expect(trash(g)).toEqual([NIJI, NIJI6, ICHIJI].sort());
  });

  it('more DON!! than the opponent (10 v 5): nothing is added', () => {
    const g = game({ opp: { active: 5, rested: 0 } });
    playCard(g, ID);
    drive(g, { cost: [V.c1], targets: [NIJI] });
    expect(hand(g)).not.toContain(NIJI);
    expect(trash(g)).toContain(NIJI);
  });

  it('equal DON!! (10 v 10) counts: the Character is added', () => {
    const g = game({ opp: { active: 4, rested: 6 } });
    playCard(g, ID);
    drive(g, { cost: [V.c1], targets: [NIJI] });
    expect(hand(g)).toContain(NIJI);
  });
});
