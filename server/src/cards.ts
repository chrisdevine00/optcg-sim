/**
 * Every card and every effect script, loaded once when the Worker starts (Cloudflare gives startup
 * its own allowance, so no move pays for it). Rooms await `ready` before they touch a game.
 */
import { loadAllScripts, type Card } from '@optcg/cards';
import type { CardLookup } from '@optcg/engine';
import { SETS } from './cards.gen.ts';

async function load(): Promise<CardLookup> {
  const byId = new Map<string, Card>();
  for (const set of SETS) for (const card of set.cards) byId.set(card.id, card);
  await loadAllScripts();
  return (id) => byId.get(id);
}

/** Started at module scope. */
export const ready: Promise<CardLookup> = load();
