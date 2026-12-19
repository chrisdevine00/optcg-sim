/** ST11-002 Uta. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, pick, V } from './helpers.ts';
import { canPick, EVENT, FILM_CHAR, mk, rested } from './helpers-st1011g1.ts';

const ID = 'ST11-002';

describe('ST11-002 Uta', () => {
  it('is printed [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[End of Your Turn]: you may trash 1 Event from your hand: set up to 1 of your {FILM} Characters as active', () => {
    const g = mk({ characters: [rested(ID), rested(V.c3)], hand: [EVENT] });
    g.act({ type: 'endTurn' });
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    expectDecision(g, 'choose', 'p1');
    // Only {FILM} Characters: the plain Character is not a candidate.
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'characters', FILM_CHAR)]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c3)).rested).toBe(true);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([EVENT]);
  });

  it('the cost may be declined: nothing is trashed or set active', () => {
    const g = mk({ characters: [rested(ID)], hand: [EVENT] });
    g.act({ type: 'endTurn' });
    decline(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('only an Event can be trashed for the cost: with no Event in hand the cost cannot be paid (accepting is not legal)', () => {
    const g = mk({ characters: [rested(ID)], hand: [V.c1] });
    g.act({ type: 'endTurn' });
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('"up to 1": nothing may be chosen after the cost was paid', () => {
    const g = mk({ characters: [rested(ID)], hand: [EVENT] });
    g.act({ type: 'endTurn' });
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    g.act({ type: 'done' });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });
});
