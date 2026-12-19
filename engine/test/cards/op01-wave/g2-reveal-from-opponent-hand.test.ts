/**
 * OP-01 wave, G2: "choose N cards from your opponent's hand; your opponent reveals those cards"
 * (OP01-063 Arlong, OP01-105 Bao Huang). A `select` from the opponent's hand, `blind` (chosen
 * face-down, QA-OP01 Q50, Q85: the seeded random pick of OP17-075) with `reveal`: the cards are
 * chosen together and shown to both players together (Q87), in card id order, and the controller
 * knows them while they stay in that hand. The rest of the hand stays hidden (ADR 0005); a `bind`
 * lets an `if` read them. Planted on vanilla cards; the reveal tests fail with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import {
  project,
  projectEvents,
  projectForSearch,
  type GameState,
  type ProjectedView,
} from '@optcg/engine';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { BLUE, dec, game, hand, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid, run } from '../m6b-w1/probe.ts';

const EVENT = 'OP03-056'; // Sanji's Pilaf, an Event

const sel = (n: number, extra: object = {}) => ({
  from: 'hand',
  owner: 'opponent',
  chooser: 'you',
  blind: true,
  reveal: true,
  pick: { exactly: n },
  bind: 'r',
  ...extra,
});
/** Reveal n; if one is an Event, draw 1. */
const probe = (n: number, extra: object = {}) =>
  ({
    id: 'a',
    kind: 'activate',
    when: 'activateMain',
    effect: [
      { do: { select: sel(n, extra) } },
      { if: { ref: 'r', matches: { category: ['Event'] } }, then: [{ do: { draw: 1 } }] },
    ],
  }) as unknown as Ability;

const mk = (p2Hand: string[], n = 2) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE], costArea: { active: 2, rested: 0 } },
    { leader: PLAIN_PURPLE, hand: p2Hand },
  );
  g.state = withAbilities(g.state, BLUE, [probe(n)]);
  return g;
};
const view = (s: GameState, p: 'p1' | 'p2') => project(s, p) as unknown as ProjectedView;
const handKnown = (s: GameState, p: 'p1' | 'p2', owner: 'p1' | 'p2') =>
  Object.values(
    Object.fromEntries(
      Object.entries(view(s, p).known).filter(([k]) => k.startsWith(`${owner}.hand`)),
    ),
  );

describe("G2 cards chosen from your opponent's hand and revealed", () => {
  it('validates; refuses a reveal that is not blind, not a fixed number, or of any owner', () => {
    expectValid([probe(2)]);
    expect(errorsOf(probe(2, { blind: undefined }))).not.toEqual([]);
    expect(errorsOf(probe(2, { pick: { upTo: 2 } }))).not.toEqual([]);
    expect(errorsOf(probe(2, { owner: 'any' }))).not.toEqual([]);
    expect(errorsOf(probe(2, { from: 'trash' }))).not.toEqual([]);
  });

  it('2 of 3 are chosen together and shown to both players at once; the third stays hidden; the hand is unchanged (Q87)', () => {
    const g = mk([V.c1, V.c2, V.c3]);
    const before = g.events.length;
    run(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' }); // nothing asked: blind
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([V.c1, V.c2, V.c3]);
    const evs = g.events.slice(before);
    const shownTo = (p: 'p1' | 'p2') =>
      projectEvents(evs, p)
        .filter((e) => e.type === 'CardRevealed')
        .map((e) => e.card as string);
    const shown = shownTo('p1');
    expect(shown).toHaveLength(2);
    expect(new Set(shown).size).toBe(2);
    expect(shown).toEqual(shown.slice().sort()); // card id order, not hand order
    expect(shownTo('p2')).toEqual(shown);
    // p1 knows exactly the two cards; the third is a hidden position of its search skeleton.
    expect(handKnown(g.state, 'p1', 'p2').sort()).toEqual(shown);
    const hidden = Object.values(projectForSearch(g.state, 'p1').skeleton.hidden).filter((h) =>
      h.startsWith('p2.hand'),
    );
    expect(hidden).toHaveLength(1);
    expect(view(g.state, 'p1').zones.p2.hand.map((c) => c.card)).toEqual([null, null, null]);
    // The owner learns nothing new of p1's hand.
    expect(handKnown(g.state, 'p2', 'p1')).toEqual([]);
  });

  it('with fewer cards than n, all of them; with none, nothing', () => {
    const g = mk([V.c2]);
    const before = g.events.length;
    run(g);
    expect(
      g.events
        .slice(before)
        .filter((e) => e.type === 'CardRevealed')
        .map((e) => e.card),
    ).toEqual([V.c2]);
    const g0 = mk([]);
    const b0 = g0.events.length;
    run(g0);
    expect(g0.events.slice(b0).some((e) => e.type === 'CardRevealed')).toBe(false);
    expect(dec(g0)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('the bind reads the revealed card: an Event draws, a Character does not', () => {
    const ge = mk([EVENT], 1);
    const he = hand(ge, 'p1').length;
    run(ge);
    expect(hand(ge, 'p1')).toHaveLength(he + 1);
    const gc = mk([V.c3], 1);
    const hc = hand(gc, 'p1').length;
    run(gc);
    expect(hand(gc, 'p1')).toHaveLength(hc);
  });

  it('the pick is seeded: the same position reveals the same cards', () => {
    const a = mk([V.c1, V.c2, V.c3, EVENT]);
    const b = mk([V.c1, V.c2, V.c3, EVENT]);
    run(a);
    run(b);
    const shown = (g: typeof a) =>
      g.events.filter((e) => e.type === 'CardRevealed').map((e) => e.card);
    expect(shown(a)).toEqual(shown(b));
  });
});
