/** The saved games, newest first; null until they have been read. A store that cannot be read has none. */
import { useEffect, useState } from 'react';
import { getStore } from './index.ts';
import { settleStore } from './open.ts';
import { useStoreReady } from './ready.ts';
import type { GameSummary } from './types.ts';

export function useGames(): GameSummary[] | null {
  const [games, setGames] = useState<GameSummary[] | null>(null);
  const ready = useStoreReady();
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    void (async () => {
      let list: GameSummary[] = [];
      try {
        await settleStore();
        list = await getStore().listGames();
      } catch {
        // No games, then.
      }
      if (alive) setGames(list);
    })();
    return () => {
      alive = false;
    };
  }, [ready]);
  return games;
}
