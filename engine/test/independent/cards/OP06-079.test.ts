/**
 * OP06-079 Kingdom of GERMA (Stage, Purple, cost 1, {Kingdom of GERMA}).
 *
 * Card text: "[Activate: Main] You may trash 1 card from your hand and rest this Stage: Look at 3
 * cards from the top of your deck; reveal up to 1 card with a type including "GERMA" and add it to
 * your hand. Then, place the rest at the bottom of your deck in any order."
 *
 * Rules: both parts of the cost (trash 1, rest this Stage) are paid together or not at all (CR
 * 8-3-1); a rested Stage cannot pay "rest this Stage" again; "type including GERMA" is a substring
 * match (here a card named GERMA 66 is allowed); "up to 1"; only the top 3 are looked at.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  canActivate,
  checkLook,
  deck,
  decline,
  hand,
  kind,
  minus,
  reachablePickSets,
  start,
  tail,
  trash,
  V,
  choose,
  offered,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-079';
const NIJI = 'OP06-064'; // {GERMA 66}
const COSETTE = 'OP06-072'; // {Kingdom of GERMA}
const GERMA_EVENT = 'OP06-078'; // named GERMA 66, type includes GERMA: allowed here
const FILL = 'OP02-060';

const TOP3 = [NIJI, FILL, COSETTE];
const REST = [GERMA_EVENT, FILL, FILL, FILL, FILL, FILL];

function game(top = TOP3, handCards: string[] = [V.c1, V.c2]) {
  return start({ p1: { stage: ID, hand: handCards, deck: [...top, ...REST] } });
}

/** Activate and pay the cost with `fodder`, stopping at the pick of the looked-at cards. */
function begin(g: ReturnType<typeof game>, fodder: string) {
  const stage = g.find('p1', 'stage', ID);
  const [ability] = g
    .legal()
    .flatMap((a) => (a.type === 'activate' && a.card === stage ? [a.ability] : []));
  g.act({ type: 'activate', card: stage, ability: ability! });
  if (offered(g, 'p1')) accept(g);
  if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', fodder)]);
}

describe('OP06-079 Kingdom of GERMA: [Activate: Main] trash 1 and rest this Stage: look at 3, add up to 1 GERMA card', () => {
  it('pays the cost, offers the GERMA cards of the top 3, adds the pick, rests the Stage and trashes 1 card', () => {
    const g = game();
    begin(g, V.c1);
    checkLook(g, { candidates: [NIJI, COSETTE], pick: [COSETTE] });
    expect(hand(g)).toEqual([V.c2, COSETTE].sort());
    expect(trash(g)).toEqual([V.c1]);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(deck(g)).toHaveLength(8);
    expect(tail(deck(g), 2)).toEqual(minus(TOP3, [COSETTE]).sort());
  });

  it('a card named GERMA 66 is offered here (no name exclusion): top 3 = GERMA 66 Event, filler, filler', () => {
    const g = game([GERMA_EVENT, FILL, FILL]);
    begin(g, V.c1);
    checkLook(g, { candidates: [GERMA_EVENT], pick: [GERMA_EVENT] });
    expect(hand(g)).toContain(GERMA_EVENT);
  });

  it('"up to 1": may add nothing; the 3 looked-at cards go to the bottom', () => {
    const g = game();
    begin(g, V.c1);
    checkLook(g, { candidates: [NIJI, COSETTE], pick: [] });
    expect(hand(g)).toEqual([V.c2]);
    expect(deck(g)).toHaveLength(9);
    expect(tail(deck(g), 3)).toEqual([...TOP3].sort());
  });

  it('adds at most 1 card even though two qualify', () => {
    const g = game();
    begin(g, V.c1);
    const sets = reachablePickSets(g);
    for (const s of sets) expect(s.split('+').filter(Boolean).length).toBeLessThanOrEqual(1);
    expect(sets.has(NIJI)).toBe(true);
    expect(sets.has(COSETTE)).toBe(true);
  });

  it('only the top 3 are looked at: a GERMA card in position 4 is not offered', () => {
    const g = game([FILL, FILL, FILL]);
    begin(g, V.c1);
    checkLook(g, { candidates: [], pick: [] });
    expect(deck(g)[0]).toBe(GERMA_EVENT);
    expect(hand(g)).toEqual([V.c2]);
  });

  it('the Stage must be active to pay "rest this Stage": a rested Stage cannot activate', () => {
    const g = start({
      p1: { stage: { card: ID, rested: true }, hand: [V.c1], deck: [...TOP3, ...REST] },
    });
    expect(canActivate(g, g.find('p1', 'stage', ID))).toBe(false);
  });

  it('the cost needs a card in hand: with an empty hand it cannot be used', () => {
    const g = game(TOP3, []);
    const stage = g.find('p1', 'stage', ID);
    const acts = g.legal().filter((a) => a.type === 'activate' && a.card === stage);
    if (acts.length) {
      g.act(acts[0]!);
      expect(offered(g, 'p1')).toBe(false);
    }
    expect(g.card(stage).rested).toBe(false);
    expect(deck(g)).toHaveLength(9);
  });

  it('declining the "you may" cost: nothing is trashed, the Stage stays active, nothing is looked at', () => {
    const g = game();
    const stage = g.find('p1', 'stage', ID);
    const [ability] = g
      .legal()
      .flatMap((a) => (a.type === 'activate' && a.card === stage ? [a.ability] : []));
    g.act({ type: 'activate', card: stage, ability: ability! });
    if (offered(g, 'p1')) decline(g);
    expect(g.card(stage).rested).toBe(false);
    expect(hand(g)).toEqual([V.c1, V.c2].sort());
    expect(deck(g)).toHaveLength(9);
  });

  it('it is not once per turn but needs the Stage active: after use the Stage is rested and cannot be used again', () => {
    const g = game();
    begin(g, V.c1);
    checkLook(g, { candidates: [NIJI, COSETTE], pick: [] });
    expect(canActivate(g, g.find('p1', 'stage', ID))).toBe(false);
  });
});
