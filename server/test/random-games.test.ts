/**
 * Whole friend games through the real room: two clients on real WebSockets, each choosing at random
 * from its own latest snapshot and knowing nothing else. Along the way they resend, drop and come back,
 * the room is evicted, and some games go back a move. Every game must reach `over` with no refusal,
 * and its record must replay.
 *
 * Each game follows from the seed in its name.
 */
import { evictDurableObject } from 'cloudflare:test';
import { nextInt, seedRng, verifyReplay, type Action, type PlayerId } from '@optcg/engine';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import { pickAction } from '../../engine/test/support/pick-action.ts';
import { entropyFor } from '../../engine/test/support/seed.ts';
import { GameSession } from '../../app/src/session/index.ts';
import { ready } from '../src/cards.ts';
import type { GameClientMsg, SeatSnapshot } from '../src/protocol.ts';
import { snapshotFor } from '../src/snapshot.ts';
import { decksFor, formatOf, type Kind } from './support/games.ts';
import { actOf, Client, endRooms, FakeGroup, NAMES, newRoom, other } from './support/room.ts';
import { giveRandom } from './support/scripted-room.ts';
import { secretFinder } from './support/secrets.ts';

const SEATS = ['p1', 'p2'] as const;
const GAMES: Record<Kind, number> = { meta: 10, standard: 10, extra: 10, sealed: 3 };
/** Far past any real game: random play ends by itself, at the latest when a deck runs out. */
const MOVES = 2000;

const games = Object.entries(GAMES).flatMap(([kind, n], k) =>
  Array.from({ length: n }, (_, i) => [kind as Kind, 1000 * (k + 5) + i, i % 3 === 0] as const),
);

describe('random games through the room', () => {
  /** What happened on the way, over all games: each kind of trouble must have come up. */
  const met = { moves: 0, resent: 0, returned: 0, evicted: 0, rewound: 0 };
  beforeEach(() => void FakeGroup.install());
  let ran = 0;
  afterEach(async () => {
    await endRooms();
    ran++;
  });
  afterAll(() => {
    // Totals over all the games: they say nothing of one game run by its seed.
    if (ran < games.length) return;
    for (const [what, n] of Object.entries(met))
      expect(n, what).toBeGreaterThan(what === 'rewound' ? 8 : 20);
  });

  it.each(games)('%s decks, seed %i (rewind: %s)', async (kind, seed, rewind) => {
    const lookup = await ready;
    let rng = seedRng(seed);
    /** True once in `n` times. */
    const once = (n: number): boolean => {
      let v: number;
      [v, rng] = nextInt(rng, n);
      return v === 0;
    };
    const decks = decksFor(kind, seed, lookup);
    const random = { entropy: entropyFor(seed), seed: 3_000_000_000 + seed };
    giveRandom(random);
    const room = await newRoom({ format: formatOf(kind) });
    const all: Client[] = [];
    const clients = {} as Record<PlayerId, Client>;
    const join = async (seat: PlayerId) =>
      all.push((clients[seat] = await Client.join(room.id, seat)));
    for (const seat of SEATS) await join(seat);
    for (const seat of SEATS) clients[seat].send({ t: 'deck', ...decks[seat] });

    const now = {} as Record<PlayerId, SeatSnapshot>;
    const states = async () => {
      for (const seat of SEATS) now[seat] = await clients[seat].state();
    };
    await states();
    let last: { seat: PlayerId; msg: GameClientMsg } | undefined;
    let toRewind = rewind;
    // Each client looks at its own snapshot to see whether it is its turn to decide.
    const decider = () => SEATS.find((seat) => now[seat].decider === seat);
    for (let i = 0; decider(); i++) {
      if (i === MOVES) throw new Error(`still going after ${MOVES} moves`);
      if (last && once(30)) {
        clients[last.seat].send(last.msg);
        expect(await clients[last.seat].state()).toEqual(now[last.seat]);
        met.resent++;
      }
      if (once(40)) {
        const seat = once(2) ? 'p1' : 'p2';
        clients[seat].close();
        await join(seat);
        expect(await clients[seat].state()).toEqual(now[seat]);
        met.returned++;
      }
      if (once(60)) {
        await evictDurableObject(room.stub);
        met.evicted++;
      }
      const asker = other(decider()!);
      if (toRewind && i > 40 && now[asker].log.moves.some((m) => m.player === asker && !m.auto)) {
        clients[asker].send({ t: 'rewind-ask' });
        for (const seat of SEATS)
          expect(await clients[seat].get('rewind-asked')).toMatchObject({ by: NAMES[asker] });
        clients[other(asker)].send({ t: 'rewind-answer', accept: true });
        for (const seat of SEATS)
          expect(await clients[seat].get('rewind-answered')).toMatchObject({ accept: true });
        await states();
        expect(now.p1.rewound).toBe(true);
        // What was undone is not sent again: that would be stale.
        last = undefined;
        toRewind = false;
        met.rewound++;
        continue;
      }
      const seat = decider()!;
      let action: Action;
      [action, rng] = pickAction(now[seat].view.actions, rng);
      last = { seat, msg: actOf(action, now[seat].actionCount, `m${i}`) };
      clients[seat].send(last.msg);
      await states();
      met.moves++;
    }
    expect(toRewind).toBe(false);

    const [over, again] = [await clients.p1.get('over'), await clients.p2.get('over')];
    expect(over.reason).toBe('rules');
    expect(again).toEqual(over);
    const { record, result } = over;
    const setup = 'setup' in record.start ? record.start.setup : undefined;
    expect(setup).toMatchObject({
      ...random,
      decks: { p1: decks.p1.deck, p2: decks.p2.deck },
    });
    expect(verifyReplay(record, lookup)).toMatchObject({ ok: true, finalChecked: true });
    const replayed = GameSession.fromRecord(lookup, record);
    for (const seat of SEATS) {
      expect(now[seat].view.result).toEqual(result);
      expect(now[seat]).toEqual(JSON.parse(JSON.stringify(snapshotFor(replayed, seat, NAMES))));
    }

    const lines = [
      record.actions,
      ...record.rewinds.map((r) => [...record.actions.slice(0, r.to), ...r.undone]),
    ];
    const hidden = secretFinder(setup!, lines, lookup);
    for (const c of all) {
      expect(c.raw.filter((m) => m.startsWith('{"t":"refused"'))).toEqual([]);
      const during = c.raw.filter((m) => !m.startsWith('{"t":"over"'));
      // One in ten, and the last: each holds the whole log so far.
      for (const [i, text] of during.entries())
        if (i % 10 === 0 || i === during.length - 1) expect(hidden(text)).toBeNull();
    }
  });
});
