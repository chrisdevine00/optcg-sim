/** OP07-090 Morgans (Character, cost 2). */
import { describe, expect, it } from 'vitest';
import {
  project,
  projectEvents,
  projectForSearch,
  type GameState,
  type ProjectedView,
} from '@optcg/engine';
import {
  dec,
  game,
  hand,
  payDon,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  PURPLE,
  trash,
  V,
} from './helpers.ts';

const ID = 'OP07-090';

/** p1 can play Morgans; p2's hand arrives as `p2Hand`; p2 draws V.c4. */
const setup = (p2Hand: string[] = [PURPLE, V.c3, V.c2]) =>
  game(
    { leader: PLAIN_BLUE, hand: [ID], costArea: { active: 2, rested: 0 } },
    {
      leader: PLAIN_PURPLE,
      hand: p2Hand,
      deck: Array.from({ length: 10 }, () => V.c4),
    },
  );
type G = ReturnType<typeof setup>;
const playMorgans = (g: G) => {
  play(g, ID);
  payDon(g);
};
const view = (s: GameState, p: 'p1' | 'p2') => project(s, p) as unknown as ProjectedView;
const p2HandKnown = (g: G) =>
  Object.fromEntries(
    Object.entries(view(g.state, 'p1').known).filter(([k]) => k.startsWith('p2.hand')),
  );

describe('OP07-090 Morgans', () => {
  it('[On Play]: the opponent chooses a card to trash, reveals the rest of their hand, then draws 1', () => {
    const g = setup();
    const before = g.events.length;
    playMorgans(g);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p2' });
    pick(g, [g.find('p2', 'hand', V.c3)]);
    expect(trash(g, 'p2')).toEqual([V.c3]);
    expect(hand(g, 'p2')).toEqual([PURPLE, V.c2, V.c4]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    // The two cards left after the trash are revealed to p1 (in card id order, not hand order).
    const seen = projectEvents(g.events.slice(before), 'p1');
    expect(
      seen.filter((e) => e.type === 'CardRevealed' && e.owner === 'p2').map((e) => e.card),
    ).toEqual([V.c2, PURPLE]);
    expect(p2HandKnown(g)).toEqual({ 'p2.hand.0': V.c2, 'p2.hand.1': PURPLE });
  });

  it('QA-OP07 Q22: the card the opponent draws afterwards is not revealed', () => {
    const g = setup();
    const before = g.events.length;
    playMorgans(g);
    pick(g, [g.find('p2', 'hand', V.c3)]);
    // Position 2 (the drawn V.c4) is neither in p1's view, nor known, nor in the search skeleton.
    expect(view(g.state, 'p1').zones.p2.hand.map((c) => c.card)).toEqual([null, null, null]);
    expect(p2HandKnown(g)['p2.hand.2']).toBeUndefined();
    const hidden = Object.values(projectForSearch(g.state, 'p1').skeleton.hidden).filter((h) =>
      h.startsWith('p2.hand'),
    );
    expect(hidden).toEqual(['p2.hand.2']);
    const seen = projectEvents(g.events.slice(before), 'p1');
    expect(seen.some((e) => e.type === 'CardRevealed' && e.card === V.c4)).toBe(false);
    const drawn = seen.filter((e) => e.type === 'CardMoved' && e.to === 'hand');
    expect(drawn).toHaveLength(1);
    expect(drawn[0]!.card).toBeUndefined();
  });

  it('the revealed cards stay known to the player of Morgans until they move; the owner learns nothing', () => {
    const g = setup();
    playMorgans(g);
    pick(g, [g.find('p2', 'hand', V.c3)]);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(p2HandKnown(g)).toEqual({ 'p2.hand.0': V.c2, 'p2.hand.1': PURPLE });
    expect(Object.keys(view(g.state, 'p2').known).filter((k) => k.startsWith('p1.hand'))).toEqual(
      [],
    );
  });

  it('with an empty hand: nothing is trashed or revealed, and the opponent still draws 1', () => {
    const g = setup([]);
    const before = g.events.length;
    playMorgans(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(hand(g, 'p2')).toEqual([V.c4]);
    expect(trash(g, 'p2')).toEqual([]);
    expect(g.events.slice(before).some((e) => e.type === 'CardRevealed' && e.owner === 'p2')).toBe(
      false,
    );
    expect(p2HandKnown(g)).toEqual({});
  });

  it('with one card: it is trashed, nothing is left to reveal, and the drawn card stays hidden', () => {
    const g = setup([V.c3]);
    playMorgans(g);
    // A pick from a hand is always asked, even with one card (ADR 0005).
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p2' });
    pick(g, [g.find('p2', 'hand', V.c3)]);
    expect(trash(g, 'p2')).toEqual([V.c3]);
    expect(hand(g, 'p2')).toEqual([V.c4]);
    expect(p2HandKnown(g)).toEqual({});
  });
});
