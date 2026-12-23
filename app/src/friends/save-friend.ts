/**
 * A finished friend game goes into History. `GameSaver` does the saving, as for games against the AI; here
 * is what it is given, and when the server hears that this player has the game (`saved`).
 */
import { useState } from 'react';
import type { PlayerId } from '@optcg/engine';
import { friendGameId, gameSaver, type SaveSource } from '../play/save-game.ts';
import { leadersOf } from '../play/review/restore.ts';
import { getStore } from '../store/index.ts';
import { useStoreStatus } from '../store/open.ts';
import { isWaiting } from '../store/pending.ts';
import type { FriendLink } from './friend-link.ts';

/**
 * Null while the game is on, and for a game that ended by an update before this device saw a position of
 * it: `over` alone says neither which seat was this player's nor anything that could be shown.
 */
export function friendSource(link: FriendLink, deckName?: string): SaveSource | null {
  const { session, ctl } = link;
  if (!session?.over || !ctl) return null;
  const { result, reason } = session.over;
  const leader = (p: PlayerId) => {
    const id = leadersOf(session.exportRecord())[p];
    return link.cards.get(id)?.name ?? id;
  };
  return {
    mode: 'friend',
    gameId: link.gameId,
    opponentName: link.name,
    me: session.seat,
    result,
    unfinished: reason !== 'rules',
    record: () => session.exportRecord(),
    leaderOf: leader,
    ...(deckName ? { deckName } : {}),
    turn: () => ctl.view().turn.number,
  };
}

export interface SavedGame {
  /** Its id in the store, once it is there. */
  id: string | null;
  /** Call it when the game is over, as often as that is heard. */
  save: (link: FriendLink) => void;
  /**
   * The player leaves the result screen. The server is told only if the game is on this device for good:
   * otherwise it keeps the game for its seven days, and opening it again tries once more.
   */
  leave: (link: FriendLink) => void;
}

export function useSavedGame(gameId: string, deckName: string | undefined): SavedGame {
  const [now, setNow] = useState<'saved' | 'waiting' | null>(null);
  // A game that waits for room is saved from elsewhere: "Save this game", or a delete.
  useStoreStatus();
  const id = friendGameId(gameId);
  const isSaved = () => now === 'saved' || (now === 'waiting' && !isWaiting(id));
  return {
    id: isSaved() ? id : null,
    save: (link) => {
      const src = friendSource(link, deckName);
      if (!src) return;
      void gameSaver
        .observe(link, src)
        .then((saved) => setNow(saved ? 'saved' : isWaiting(id) ? 'waiting' : null));
    },
    leave: (link) => {
      if (isSaved() && getStore().kind === 'indexeddb') link.tellSaved();
    },
  };
}
