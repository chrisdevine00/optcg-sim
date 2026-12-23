/**
 * Test support: a friend game without a network. The game is a real server session (with `entropy`), its
 * snapshots are the server's own, and `take` answers a client's act as `GameRoom.act` does.
 */
import {
  ENGINE_VERSION,
  nextInt,
  seedRng,
  type DeckSpec,
  type GameState,
  type PlayerId,
  type ScenarioSpec,
} from '@optcg/engine';
import { seedStreams } from '../../../engine/src/rng.ts';
import { pickAction } from '../../../engine/test/support/pick-action.ts';
import { deckPool, randomDeckFrom } from '../../../engine/test/support/random-deck.ts';
import { entropyFor } from '../../../engine/test/support/seed.ts';
import type { GameClientMsg, GameServerMsg } from '../../../server/src/protocol.ts';
import { refusal } from '../../../server/src/refusals.ts';
import { snapshotFor } from '../../../server/src/snapshot.ts';
import { RemoteSession } from '../../src/friends/remote-session.ts';
import { GameSession, type Start } from '../../src/session/index.ts';
import { cardMap, lookup, metaDecks } from '../support.ts';

export const SEATS = ['p1', 'p2'] as const;
export const other = (p: PlayerId): PlayerId => (p === 'p1' ? 'p2' : 'p1');
const HUMANS = { p1: 'human', p2: 'human' } as const;
const NAMES = { p1: 'Ana', p2: 'Ben' } as const;
export const HELLO = {
  t: 'hello',
  token: 'token-of-ana',
  stamp: { engine: ENGINE_VERSION, data: 'data' },
} as const;

/** What a client receives is JSON: no `undefined`, no shared objects. */
export const wire = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** A server game from its seed: tournament decks for even seeds, random Standard decks for odd ones. */
export function serverGame(seed: number, decks: Record<PlayerId, DeckSpec> = decksOf(seed)) {
  return new GameSession(lookup, { setup: { seed, entropy: entropyFor(seed), decks } }, HUMANS);
}

function decksOf(seed: number): Record<PlayerId, DeckSpec> {
  const meta = metaDecks();
  if (seed % 2 === 0)
    return { p1: meta[seed % meta.length]!, p2: meta[(seed * 7 + 3) % meta.length]! };
  const pool = deckPool([{ cards: [...cardMap().values()] }], 'standard');
  const one = randomDeckFrom(pool, lookup, seedRng(seed), 'standard');
  const two = randomDeckFrom(pool, lookup, one.rng, 'standard');
  const bare = ({ leader, main }: DeckSpec): DeckSpec => ({ leader, main });
  return { p1: bare(one.deck), p2: bare(two.deck) };
}

/** Plays at random as the room does, until `stop` (asked at each decision) or the end. */
export function playOn(
  game: GameSession,
  rng: number,
  stop: (game: GameSession) => boolean = () => false,
): number {
  for (let i = 0; ; i++) {
    while (game.autoSkip(true));
    const seat = game.decider();
    if (!seat || stop(game)) return rng;
    let action;
    [action, rng] = pickAction(game.view(seat).actions, rng);
    if (!game.apply(seat, action, `r${i}`).ok) throw new Error('a move it offered failed');
  }
}

/** `n` positions of a random game, spread over it; `each` sees the session as it stands there. */
export function positions(seed: number, n: number, each: (game: GameSession) => void): void {
  const whole = serverGame(seed);
  let rng = playOn(whole, seedRng(seed));
  const at = new Set<number>();
  while (at.size < n) {
    let i: number;
    [i, rng] = nextInt(rng, whole.actionCount);
    at.add(i);
  }
  const game = serverGame(seed);
  playOn(game, seedRng(seed), (g) => {
    if ([...at].some((i) => i <= g.actionCount)) {
      for (const i of at) if (i <= g.actionCount) at.delete(i);
      each(g);
    }
    return at.size === 0;
  });
}

export class Room {
  readonly game: GameSession;
  /** Everything each client sent, answered or not. */
  readonly sent: Record<PlayerId, GameClientMsg[]> = { p1: [], p2: [] };
  readonly remote: Record<PlayerId, RemoteSession>;
  private taken: Record<PlayerId, number> = { p1: 0, p2: 0 };

  constructor(game: GameSession | Start) {
    this.game = game instanceof GameSession ? game : new GameSession(lookup, game, HUMANS);
    const client = (seat: PlayerId) =>
      new RemoteSession(lookup, seat, (m) => this.sent[seat].push(wire(m)), {
        id: 'game-1',
        hello: HELLO,
      });
    this.remote = { p1: client('p1'), p2: client('p2') };
    this.showAll();
  }

  tell(seat: PlayerId, msg: GameServerMsg): void {
    this.remote[seat].receive(wire(msg));
  }
  show(seat: PlayerId): void {
    this.tell(seat, { t: 'state', seat, snapshot: snapshotFor(this.game, seat, NAMES) });
  }
  showAll(): void {
    for (const seat of SEATS) this.show(seat);
  }

  /** The acts of a seat so far. */
  acts(seat: PlayerId) {
    return this.sent[seat].filter((m) => m.t === 'act');
  }

  /** Answers the oldest message of `seat` not answered yet. False when there is none. */
  take(seat: PlayerId): boolean {
    const msg = this.sent[seat][this.taken[seat]];
    if (!msg) return false;
    this.taken[seat]++;
    if (msg.t === 'hello') this.show(seat);
    if (msg.t !== 'act') return true;
    if (msg.at !== this.game.actionCount) {
      this.tell(seat, refusal('stale'));
      this.show(seat);
    } else if (seat !== this.game.decider() && msg.action.type !== 'concede')
      this.tell(seat, refusal('not-your-decision'));
    else if (!this.game.apply(seat, msg.action, msg.intentId).ok)
      this.tell(seat, refusal('illegal'));
    else {
      while (this.game.autoSkip(true));
      this.showAll();
    }
    return true;
  }

  /** Goes back to `seat`'s last decision, as an accepted rewind does. */
  rewind(seat: PlayerId): void {
    this.game.backToLastDecision(seat);
    for (const p of SEATS) this.tell(p, { t: 'rewind-answered', accept: true });
    this.showAll();
  }
}

/** A set position as a server game: a scenario has no `entropy` of its own, so the state is given it. */
export function serverPosition(spec: Omit<ScenarioSpec, 'cards' | 'seed'>): GameSession {
  const game = new GameSession(lookup, { scenario: { seed: 1, ...spec } }, HUMANS);
  const inside = game as unknown as { state: GameState; checkpoints: Map<number, GameState> };
  inside.state = { ...inside.state, ...seedStreams(1, entropyFor(1)) } as unknown as GameState;
  inside.checkpoints.set(0, inside.state);
  return game;
}
