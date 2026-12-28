import { GameSession } from '../../app/src/session/index.ts';
import type { DeckSpec } from '@optcg/engine';
import { beforeAll, describe, expect, it } from 'vitest';
import meta from '../../ai/test/fixtures/meta-lists.pinned.json';
import source from '../src/protocol.ts?raw';
import { readGameMessage } from '../src/game-message.ts';
import { PROTOCOL } from '../src/protocol-number.ts';
import { toHex } from '../src/random.ts';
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

/**
 * Every message format there was, by its number: a hash of protocol.ts without comments and spaces. What
 * its types import (`Action`, `ProjectedView`, `Move`, ...) is not in it: raise the number for those too.
 */
const FORMATS: Record<number, string> = {
  1: '016dd965fea3839a',
  // DeckSpec gained `allowPreview` (2026-12-24).
  2: '016dd965fea3839a',
  // The `roll` action, and the rolls in the view (2026-12-27).
  3: '016dd965fea3839a',
};

describe('the protocol number', () => {
  it('is raised with every change of protocol.ts', async () => {
    const types = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '').replace(/\s+/g, '');
    expect(types).toContain('exporttypeGameServerMsg=');
    const hash = toHex(
      new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(types))),
    ).slice(0, 16);
    expect(
      { [PROTOCOL]: hash },
      'The messages changed: raise PROTOCOL (protocol-number.ts) and add a line to FORMATS here.',
    ).toEqual({ [PROTOCOL]: FORMATS[PROTOCOL] });
    expect(Object.keys(FORMATS).at(-1)).toBe(String(PROTOCOL));
  });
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

describe('a deck message', () => {
  const read = (deck: object) => readGameMessage(JSON.stringify({ t: 'deck', deck }));
  const base = { leader: 'OP01-001', main: ['OP01-016'] };

  it('keeps "allow preview cards" only when on, and refuses another shape', () => {
    expect(read({ ...base, allowPreview: true })).toEqual({
      t: 'deck',
      deck: { ...base, allowPreview: true },
    });
    expect(read({ ...base, allowPreview: false })).toEqual({ t: 'deck', deck: base });
    expect(read({ ...base, allowPreview: 'yes' })).toBe('bad-deck');
  });
});
