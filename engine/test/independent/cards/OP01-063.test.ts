/**
 * OP01-063 Arlong (Blue Character, cost 4, 5000, Counter +1000, {Fish-Man}/{Arlong Pirates}).
 * Card text: "[DON!! x1] [Activate: Main] You may rest this Character: Choose 1 card from your
 * opponent's hand; your opponent reveals that card. If the revealed card is an Event, place up to 1
 * card from your opponent's Life area at the bottom of the owner's deck."
 * Q&A: the card is chosen without seeing the hand; with an empty hand nothing happens.
 * Hidden information: the revealed card is shown to both players; the rest of the hand stays hidden.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  canActivate,
  deck,
  hand,
  pos,
  revealedTo,
  seenBy,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-063';
const EV = 'OP01-056'; // Demon Face, a Green Event
const LIFE = [VN.c1, VN.c2, VN.c3];

const board = (h: string[], opts: { don?: number; life?: string[]; rested?: boolean } = {}) =>
  pos(
    { characters: [{ card: U, don: opts.don ?? 1, rested: opts.rested ?? false }] },
    { hand: h, life: opts.life ?? LIFE },
  );
const arlong = (g: ReturnType<typeof pos>) => at(g, 'p1', 'characters', U);
/** Cards other than Arlong that the events showed to a viewer. */
const shown = (g: ReturnType<typeof pos>, viewer: 'p1' | 'p2') =>
  revealedTo(g, viewer).filter((c) => c !== U);

describe('OP01-063 Arlong', () => {
  it('rests Arlong as the cost', () => {
    const g = board([EV]);
    activate(g, arlong(g));
    expect(g.card(arlong(g)).rested).toBe(true);
  });

  it('a revealed Event puts 1 of the opponent’s Life cards at the bottom of their deck', () => {
    const g = board([EV]);
    const deckBefore = deck(g, 'p2').length;
    activate(g, arlong(g));
    expect(g.life('p2')).toBe(2);
    expect(deck(g, 'p2')).toHaveLength(deckBefore + 1);
    expect(LIFE).toContain(deck(g, 'p2').at(-1));
  });

  it('a revealed Character does nothing to the Life area', () => {
    const g = board([VN.c4]);
    const deckBefore = deck(g, 'p2').length;
    activate(g, arlong(g));
    expect(g.life('p2')).toBe(3);
    expect(deck(g, 'p2')).toHaveLength(deckBefore);
  });

  it('the revealed card is shown to both players', () => {
    const g = board([EV]);
    activate(g, arlong(g));
    expect(shown(g, 'p1')).toEqual([EV]);
    expect(shown(g, 'p2')).toEqual([EV]);
  });

  it('the card stays in the opponent’s hand after being revealed', () => {
    const g = board([EV]);
    activate(g, arlong(g));
    expect(hand(g, 'p2')).toEqual([EV]);
  });

  it('only 1 card is revealed; the rest of the hand stays hidden from the activating player', () => {
    const g = board([VN.c4, VN.c5, VN.c6]);
    expect(seenBy(g, 'p1', 'p2', 'hand')).toEqual([null, null, null]);
    activate(g, arlong(g));
    const seen = shown(g, 'p1');
    expect(seen).toHaveLength(1);
    expect([VN.c4, VN.c5, VN.c6]).toContain(seen[0]);
    expect(seenBy(g, 'p1', 'p2', 'hand').filter((c) => c !== null)).toHaveLength(0);
    // Its owner sees nothing new either: the same single card was revealed.
    expect(shown(g, 'p2')).toEqual(seen);
  });

  it('whatever is revealed decides the Life effect: an all-Event hand always costs a Life card, a Character-only hand never', () => {
    const ev = board([EV, EV, EV]);
    activate(ev, arlong(ev));
    expect(ev.life('p2')).toBe(2);
    const ch = board([VN.c4, VN.c5, VN.c6]);
    activate(ch, arlong(ch));
    expect(ch.life('p2')).toBe(3);
  });

  it('mixed hand: the Life card moves exactly when the revealed card is the Event', () => {
    const g = board([EV, VN.c4, VN.c5]);
    activate(g, arlong(g));
    const revealed = shown(g, 'p1')[0];
    expect(g.life('p2')).toBe(revealed === EV ? 2 : 3);
  });

  it('Q&A: with no cards in the opponent’s hand nothing happens (Life unchanged)', () => {
    const g = board([]);
    activate(g, arlong(g));
    expect(g.life('p2')).toBe(3);
    expect(shown(g, 'p1')).toEqual([]);
  });

  it('with an Event revealed but no Life cards, nothing is placed in the deck', () => {
    const g = board([EV], { life: [] });
    const deckBefore = deck(g, 'p2').length;
    activate(g, arlong(g));
    expect(g.life('p2')).toBe(0);
    expect(deck(g, 'p2')).toHaveLength(deckBefore);
  });

  it('needs [DON!! x1]: with no DON!! attached it cannot be activated', () => {
    const g = board([EV], { don: 0 });
    expect(canActivate(g, arlong(g))).toBe(false);
  });

  it('cannot be activated while Arlong is rested (the rest cost cannot be paid)', () => {
    const g = board([EV], { rested: true });
    expect(abilities(g, arlong(g))).toEqual([]);
    expect(g.life('p2')).toBe(3);
  });

  it('after use Arlong is rested, so it cannot be used a second time this turn', () => {
    const g = board([EV, EV]);
    activate(g, arlong(g));
    expect(canActivate(g, arlong(g))).toBe(false);
  });
});
