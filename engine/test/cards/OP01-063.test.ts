/** OP01-063 Arlong (OP-01 wave G2, G3). */
import { describe, expect, it } from 'vitest';
import { projectEvents } from '@optcg/engine';
import { accept, dec, decline, game, PLAIN_BLUE, PLAIN_PURPLE, PURPLE, V } from './helpers.ts';
import { activate, offeredAb } from './helpers-w3s.ts';

const ID = 'OP01-063';
const EVENT = 'OP03-056'; // Sanji's Pilaf: an Event with a [Trigger]

const mk = (
  p2Hand: string[],
  arlong: object = { card: ID, don: 1 },
  life = [EVENT, PURPLE, PURPLE],
) =>
  game(
    { leader: PLAIN_BLUE, characters: [arlong as never], costArea: { active: 2, rested: 0 } },
    { leader: PLAIN_PURPLE, hand: p2Hand, life, deck: [V.c1, V.c1] },
  );
type G = ReturnType<typeof mk>;
const arlong = (g: G) => g.find('p1', 'characters', ID);
const use = (g: G) => activate(g, arlong(g), 'reveal');

describe('OP01-063 Arlong', () => {
  it('[DON!! x1] [Activate: Main] rest: an Event revealed places the top Life card at the bottom of the owner deck, with no [Trigger]', () => {
    const g = mk([EVENT]);
    const n = g.events.length;
    use(g);
    expect(g.card(arlong(g)).rested).toBe(true);
    accept(g); // "up to 1"
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(g.zone('p2', 'deck').map((c) => c.card)).toEqual([V.c1, V.c1, EVENT]);
    const evs = g.events.slice(n);
    expect(evs.some((e) => e.type === 'TriggerRevealed')).toBe(false);
    // The revealed hand card is shown to both players; the Life card to neither.
    for (const p of ['p1', 'p2'] as const)
      expect(
        projectEvents(evs, p)
          .filter((e) => e.type === 'CardRevealed')
          .map((e) => e.card),
      ).toEqual([EVENT]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([EVENT]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('a revealed non-Event does nothing more; "up to" may decline after an Event', () => {
    const g = mk([V.c2]);
    use(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p2', 'life')).toHaveLength(3);
    const h = mk([EVENT]);
    use(h);
    decline(h);
    expect(h.zone('p2', 'life')).toHaveLength(3);
    expect(h.zone('p2', 'deck')).toHaveLength(2);
  });

  it('can be activated the turn it is played (QA-OP01 Q49), but not without a DON!! given or while rested', () => {
    const g = mk([EVENT], { card: ID, don: 1, playedThisTurn: true });
    expect(offeredAb(g, arlong(g), 'reveal')).toBe(true);
    const none = mk([EVENT], { card: ID });
    expect(offeredAb(none, arlong(none), 'reveal')).toBe(false);
    const restedOne = mk([EVENT], { card: ID, don: 1, rested: true });
    expect(offeredAb(restedOne, arlong(restedOne), 'reveal')).toBe(false);
  });

  it('the card is chosen face-down: nothing is asked of either player before the reveal (QA-OP01 Q50, Q51)', () => {
    const g = mk([V.c2, V.c3, EVENT]);
    const n = g.events.length;
    use(g);
    const shown = g.events.slice(n).filter((e) => e.type === 'CardRevealed');
    expect(shown).toHaveLength(1);
    // An Event offers the Life move; a Character ends the effect.
    if (shown[0]!.card === EVENT) accept(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p2', 'hand')).toHaveLength(3);
  });

  it('with an empty opponent hand it can be activated and nothing happens (QA-OP01 Q52)', () => {
    const g = mk([]);
    expect(offeredAb(g, arlong(g), 'reveal')).toBe(true);
    const n = g.events.length;
    use(g);
    expect(g.card(arlong(g)).rested).toBe(true);
    expect(g.events.slice(n).some((e) => e.type === 'CardRevealed')).toBe(false);
    expect(g.zone('p2', 'life')).toHaveLength(3);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('with an Event revealed and no Life cards, nothing is asked', () => {
    const g = mk([EVENT], { card: ID, don: 1 }, []);
    use(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p2', 'deck')).toHaveLength(2);
  });
});
