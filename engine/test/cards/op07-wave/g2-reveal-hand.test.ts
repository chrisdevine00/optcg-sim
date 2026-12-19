/**
 * OP-07 wave, G2: "your opponent reveals their hand" (OP07-090 Morgans). Every card in the
 * opponent's hand when it resolves is shown to the controller, who knows it while it stays there;
 * the card drawn afterwards is not shown (QA-OP07 Q22). Hidden information (ADR 0005): the
 * controller's view and search skeleton name exactly the revealed cards, in card id order (not the
 * order the cards came into the hand), and the owner's view does not change.
 * Planted on vanilla cards; each test fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import {
  project,
  projectEvents,
  projectForSearch,
  type GameState,
  type ProjectedView,
} from '@optcg/engine';
import { internals, withAbilities, type Ability } from '../../../src/testing.ts';
import { BLUE, dec, game, PLAIN_BLUE, PLAIN_PURPLE, play, PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

/** "[Activate: Main] Your opponent reveals their hand. Then, your opponent draws 1 card." */
const probe = {
  id: 'a',
  kind: 'activate',
  when: 'activateMain',
  effect: [{ do: { revealHand: 'opponent' } }, { do: { draw: 1, player: 'opponent' } }],
} as unknown as Ability;

/** p2's hand arrives as PURPLE (ST05-007) then V.c2 (OP02-080); its deck is all V.c3. */
const mk = (p2Hand: string[] = [PURPLE, V.c2]) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE], costArea: { active: 2, rested: 0 } },
    {
      leader: PLAIN_PURPLE,
      hand: p2Hand,
      deck: Array.from({ length: 10 }, () => V.c3),
      costArea: { active: 4, rested: 0 },
    },
  );
  g.state = withAbilities(g.state, BLUE, [probe]);
  return g;
};
type G = ReturnType<typeof mk>;
const run = (g: G) =>
  g.act({ type: 'activate', card: g.find('p1', 'characters', BLUE), ability: 'a' });
const view = (s: GameState, p: 'p1' | 'p2') => project(s, p) as unknown as ProjectedView;
const handKnown = (s: GameState, p: 'p1' | 'p2', owner: 'p1' | 'p2') =>
  Object.fromEntries(
    Object.entries(view(s, p).known).filter(([k]) => k.startsWith(`${owner}.hand`)),
  );

describe('G2 "your opponent reveals their hand"', () => {
  it('validates; only the opponent’s hand', () => {
    expectValid([probe]);
    expect(errorsOf({ ...probe, effect: [{ do: { revealHand: 'you' } }] })).not.toEqual([]);
  });

  it('the controller knows every card that was in the hand, in card id order; the drawn card stays hidden (QA-OP07 Q22)', () => {
    const g = mk();
    const before = g.events.length;
    run(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([PURPLE, V.c2, V.c3]);
    // p1's view: the two revealed cards, by card id, not by when they came; position 2 is hidden.
    expect(handKnown(g.state, 'p1', 'p2')).toEqual({ 'p2.hand.0': V.c2, 'p2.hand.1': PURPLE });
    expect(view(g.state, 'p1').zones.p2.hand.map((c) => c.card)).toEqual([null, null, null]);
    // The search skeleton agrees: only the drawn card is a hidden position.
    const hidden = Object.values(projectForSearch(g.state, 'p1').skeleton.hidden).filter((h) =>
      h.startsWith('p2.hand'),
    );
    expect(hidden).toEqual(['p2.hand.2']);
    // The events p1 sees name the two cards (in card id order) and not the draw.
    const seen = projectEvents(g.events.slice(before), 'p1');
    expect(seen.filter((e) => e.type === 'CardRevealed').map((e) => e.card)).toEqual([
      V.c2,
      PURPLE,
    ]);
    const drawn = seen.find((e) => e.type === 'CardMoved' && e.to === 'hand');
    expect(drawn).toBeDefined();
    expect(drawn!.card).toBeUndefined();
    // The owner's view is unchanged: it sees its own hand and knows nothing new of p1's.
    expect(view(g.state, 'p2').zones.p2.hand.map((c) => c.card)).toEqual([PURPLE, V.c2, V.c3]);
    expect(handKnown(g.state, 'p2', 'p1')).toEqual({});
  });

  it('a revealed card is known while it stays in the hand, and forgotten when it moves', () => {
    const g = mk();
    run(g);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    // p2 drew again: the two revealed cards are still known, both new cards are hidden.
    expect(handKnown(g.state, 'p1', 'p2')).toEqual({ 'p2.hand.0': V.c2, 'p2.hand.1': PURPLE });
    play(g, V.c2);
    expect(handKnown(g.state, 'p1', 'p2')).toEqual({ 'p2.hand.0': PURPLE });
    expect(internals(g.state).known.p1).toHaveLength(1);
  });

  it('an empty hand reveals nothing', () => {
    const g = mk([]);
    const before = g.events.length;
    run(g);
    expect(g.events.slice(before).some((e) => e.type === 'CardRevealed')).toBe(false);
    expect(handKnown(g.state, 'p1', 'p2')).toEqual({});
  });
});
