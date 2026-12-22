import { GameSession } from '../../app/src/session/index.ts';
import type { DeckSpec } from '@optcg/engine';
import { beforeAll, describe, expect, it } from 'vitest';
import meta from '../../ai/test/fixtures/meta-lists.pinned.json';
import { ready } from '../src/cards.ts';
import { snapshotFor } from '../src/snapshot.ts';

const NAMES = { p1: 'Ana', p2: 'Ben' };

const deck = (archetype: number): DeckSpec => {
  const list = meta.archetypes[archetype]!.lists[0]!;
  return {
    leader: list.leader,
    main: list.main.flatMap((c) => Array.from({ length: c.count }, () => c.id)),
  };
};

/** A game a few decisions in: the first legal action of whoever decides, twelve times. */
let session: GameSession;
beforeAll(async () => {
  session = new GameSession(
    await ready,
    { setup: { seed: 7, decks: { p1: deck(0), p2: deck(1) }, chooser: 'p1' } },
    { p1: 'human', p2: 'human' },
  );
  for (let i = 0; i < 12; i++) {
    const who = session.decider();
    if (!who) break;
    const action = session.view(who).actions[0];
    if (!action) break;
    expect(session.apply(who, action).ok).toBe(true);
  }
  expect(session.actionCount).toBeGreaterThan(0);
});

describe('the seat snapshot', () => {
  it('holds exactly the protocol fields, and no game state', () => {
    const snap = snapshotFor(session, 'p1', NAMES);
    expect(Object.keys(snap)).not.toContain('state');
    expect(Object.keys(snap).sort()).toEqual([
      'actionCount',
      'decider',
      'log',
      'names',
      'rewound',
      'search',
      'slots',
      'turns',
      'view',
    ]);
  });

  it('is what the session shows that seat', () => {
    for (const seat of ['p1', 'p2'] as const) {
      const snap = snapshotFor(session, seat, NAMES);
      expect(snap.view).toEqual(session.view(seat));
      expect(snap.search).toEqual(session.searchView(seat));
      expect(snap.log).toEqual(session.log(seat));
      expect(snap.actionCount).toBe(session.actionCount);
      expect(snap.decider).toBe(session.decider());
      expect(snap.slots).toEqual({
        p1: session.characterSlots('p1'),
        p2: session.characterSlots('p2'),
      });
      expect(snap.rewound).toBe(false);
      expect(snap.names).toEqual(NAMES);
      expect(snap.turns).toEqual(session.turns());
    }
  });

  it('survives the trip as JSON', () => {
    const snap = snapshotFor(session, 'p2', NAMES);
    expect(JSON.parse(JSON.stringify(snap))).toEqual(snap);
  });
});
