/**
 * A finished friend game goes into History. `GameSaver` does the saving, as for games against the AI; here
 * is what it is given, and when the server hears that this player has the game (`saved`).
 */
import { useState } from 'react';
import { friendGameId, gameSaver, type SaveSource } from '../play/save-game.ts';
import { leadersOf } from '../play/review/restore.ts';
import { getStore } from '../store/index.ts';
import { useStoreStatus } from '../store/open.ts';
import { isStashed, isWaiting } from '../store/pending.ts';
import type { FriendLink } from './friend-link.ts';
import type { AgreedGame } from './membership.ts';

/** What this device kept of the game while it was on. */
type Kept = Pick<AgreedGame, 'rival' | 'deckName' | 'seat' | 'turn'>;

/**
 * Null while the game is on. A game that an update ended comes without a position: then the seat and the
 * turn are what this device kept, and null means that it never saw the game.
 */
export function friendSource(link: FriendLink, kept: Kept): SaveSource | null {
  const { over, session, ctl } = link;
  const me = session?.seat ?? kept.seat;
  const turn = ctl?.view().turn.number ?? kept.turn;
  if (!over || !me || turn === undefined) return null;
  const { result, reason, record } = over;
  const leaders = leadersOf(record);
  const opponentName = session?.names?.[me === 'p1' ? 'p2' : 'p1'] ?? kept.rival;
  return {
    mode: 'friend',
    gameId: link.gameId,
    ...(opponentName ? { opponentName } : {}),
    me,
    result,
    unfinished: reason !== 'rules',
    record: () => structuredClone(record),
    leaderOf: (p) => link.cards.get(leaders[p])?.name ?? leaders[p],
    ...(kept.deckName ? { deckName: kept.deckName } : {}),
    turn: () => turn,
  };
}

export interface SavedGame {
  /** Its id in the store, once it is there. */
  id: string | null;
  /**
   * Call it when the game is over, as often as that is heard. True once the game, or a copy of it, is where
   * it outlives this page, or there is nothing to save: only then may this device forget that the game ended.
   */
  save: (link: FriendLink) => Promise<boolean>;
  /**
   * The player leaves this screen, by whatever way inside the app. If the game is over the server is told,
   * but only if it is on this device for good: otherwise the server keeps the game for its seven days, and
   * opening it again tries once more.
   */
  leave: (link: FriendLink) => void;
}

export function useSavedGame(gameId: string, kept: Kept): SavedGame {
  const [now, setNow] = useState<'saved' | 'here' | 'waiting' | null>(null);
  // A game that waits for room is saved from elsewhere: "Save this game", or a delete.
  useStoreStatus();
  const id = friendGameId(gameId);
  const isSaved = now === 'saved' || (now === 'waiting' && !isWaiting(id));
  return {
    id: isSaved || now === 'here' ? id : null,
    save: async (link) => {
      const src = friendSource(link, kept);
      if (!src) return true;
      // With no database it is here until the page closes, and maybe longer: nothing to rely on.
      const durable = getStore().kind === 'indexeddb';
      const saved = await gameSaver.observe(link, src);
      setNow(saved ? (durable ? 'saved' : 'here') : isWaiting(id) ? 'waiting' : null);
      return (saved !== null && durable) || isStashed(id);
    },
    leave: (link) => {
      if (isSaved && getStore().kind === 'indexeddb') link.tellSaved();
    },
  };
}
