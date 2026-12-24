/**
 * The friends group this device is in: the secret of its link, and once it joined, its token and name.
 * One entry of `localStorage`, in no export. The secret goes from here to the group's socket and to
 * nowhere else: never into a log, an error, a title or another address.
 *
 * Part of the first file every page loads (main.tsx takes the link out of the address bar before
 * anything else happens, and the header asks `hasJoined`), so it stays small and imports nothing.
 */
import type { CardId, DeckSpec, PlayerId } from '@optcg/engine';
import type { ChallengeFormat } from '../../../server/src/protocol.ts';

const KEY = 'optcg.friends';

/** A game that was agreed on, for the pages before and beside it. The game itself is on the server. */
export interface AgreedGame {
  id: string;
  /** Not known on a device that did not hear of the challenge. */
  format?: ChallengeFormat;
  /** The other player. */
  rival?: string;
  /** What this player sent, to be sent again until the game starts. */
  deck?: SentDeck;
  /** This device has seen the game: it no longer waits for decks. */
  started?: true;
  /** The deck the game started with, for its row in History. */
  deckName?: string;
  /**
   * This player's seat, and the last turn this device saw. A game that an update ends has no position to
   * show any more, and says neither.
   */
  seat?: PlayerId;
  turn?: number;
  /** This device was shown how it ended: there is nothing left to go back for. */
  seenEnd?: true;
}
export interface SentDeck {
  name: string;
  deck: DeckSpec;
  pool?: CardId[];
}

export interface Group {
  secret: string;
  /** Not there before the first `welcome`, nor after the link stopped working. */
  token?: string;
  /** As the group has it. Not there before the first `welcome`. */
  name?: string;
  game?: AgreedGame;
}

const listeners = new Set<() => void>();
/** The entry as last read, so that readers get the same object until it changes. */
let raw: string | null = null;
let read: Group | null = null;
/** Set while storage takes nothing: the group is known to this page only. */
let unkept: Group | null | undefined;
let offer: string | null = null;

const isText = (x: unknown): x is string => typeof x === 'string' && x !== '';
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);
const FORMATS: readonly unknown[] = ['standard', 'extra', 'sealed'];

function parseGame(x: Partial<AgreedGame> | undefined): AgreedGame | undefined {
  if (!isText(x?.id)) return undefined;
  const { id, format, rival, deck: sent, started, deckName, seat, turn, seenEnd } = x;
  const pool = sent?.pool;
  const whole =
    isText(sent?.name) &&
    isText(sent.deck?.leader) &&
    isTexts(sent.deck.main) &&
    (pool === undefined || isTexts(pool));
  return {
    id,
    ...(FORMATS.includes(format) ? { format: format! } : {}),
    ...(isText(rival) ? { rival } : {}),
    ...(whole ? { deck: sent } : {}),
    ...(started === true ? { started } : {}),
    ...(isText(deckName) ? { deckName } : {}),
    ...((seat === 'p1' || seat === 'p2') && Number.isInteger(turn) && turn! >= 0
      ? { seat, turn: turn! }
      : {}),
    ...(seenEnd === true ? { seenEnd } : {}),
  };
}

function parse(text: string | null): Group | null {
  if (!text) return null;
  try {
    const x = JSON.parse(text) as Partial<Group> | null;
    if (!isText(x?.secret)) return null;
    const game = parseGame(x.game);
    return {
      secret: x.secret,
      ...(isText(x.token) ? { token: x.token } : {}),
      ...(isText(x.name) ? { name: x.name } : {}),
      ...(game ? { game } : {}),
    };
  } catch {
    return null;
  }
}

export function groupNow(): Group | null {
  if (unkept !== undefined) return unkept;
  let now: string | null = null;
  try {
    now = window.localStorage.getItem(KEY);
  } catch {
    // Blocked: there is nothing kept.
  }
  if (now !== raw) {
    raw = now;
    read = parse(now);
  }
  return read;
}

function write(next: Group | null): void {
  try {
    if (next) window.localStorage.setItem(KEY, JSON.stringify(next));
    else window.localStorage.removeItem(KEY);
    unkept = undefined;
  } catch {
    unkept = next;
  }
  tell();
}
const tell = () => listeners.forEach((fn) => fn());

/** Has it joined a group, at any time? Then the header leads to the friends page. */
export const hasJoined = (): boolean => groupNow()?.name !== undefined;

/**
 * What else goes with the group: whoever joins again is a new device to the server, and a seat belongs to
 * one device. '' when this device knows of no game. Such a game may have ended since.
 */
export const seatLost = (): string =>
  groupNow()?.game
    ? 'If your game with a friend is still open, this device loses its seat in it.'
    : '';

/** False when storage is blocked or full: the group is forgotten with the page. */
export const isKept = (): boolean => unkept === undefined;

export function subscribeGroup(fn: () => void): () => void {
  listeners.add(fn);
  // Another tab changed it.
  window.addEventListener('storage', fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', fn);
  };
}

/** Changes what is kept of a game, or forgets it, unless another one took its place meanwhile. */
export function keepGame(secret: string, id: string, change: Partial<AgreedGame> | null): void {
  const game = groupNow()?.game;
  if (game?.id === id) keepGroup(secret, { game: change ? { ...game, ...change } : undefined });
}

/** Changes what is kept of a group, unless another one took its place meanwhile. */
export function keepGroup(
  secret: string,
  change: { [K in 'token' | 'name' | 'game']?: Group[K] | undefined },
): void {
  const now = groupNow();
  if (now?.secret === secret) write({ ...now, ...change } as Group);
}

export const forgetGroup = (): void => {
  offer = null;
  write(null);
};

// ---------------------------------------------------------------------------------------------
// Links
// ---------------------------------------------------------------------------------------------

/** The secret in a link, or in a text with one. */
export function linkIn(text: string): string | null {
  const found = /#k=([^\s<>"']{1,500})(?=$|[\s<>"'])/.exec(text)?.[1];
  if (!found) return null;
  try {
    // Encoding is only a check: half a character would fail later, where the address is made.
    const secret = decodeURIComponent(found).trim();
    return encodeURIComponent(secret) === '' ? null : secret;
  } catch {
    return null;
  }
}

/** Takes the group link out of the address bar, if there is one. */
export function takeLink(): void {
  const { pathname, search, hash } = window.location;
  if (!hash.startsWith('#k=') || !/\/friends\/?$/.test(pathname)) return;
  window.history.replaceState(null, '', pathname + search);
  const secret = linkIn(hash);
  if (secret) openLink(secret);
}

/** A device that is in another group is asked first (`offered`). */
export function openLink(secret: string): void {
  const now = groupNow();
  if (now?.secret === secret) return;
  if (now?.token === undefined) return write({ secret });
  offer = secret;
  tell();
}

/** The secret of a link that waits for a yes. */
export const offered = (): string | null => offer;
export function joinOffered(): void {
  const secret = offer;
  offer = null;
  if (secret) write({ secret });
}
export function refuseOffered(): void {
  offer = null;
  tell();
}

export function resetGroupForTests(): void {
  raw = read = offer = null;
  unkept = undefined;
  listeners.clear();
}
