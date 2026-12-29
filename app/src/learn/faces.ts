/** The lessons' cards, for the pictures on the stage and in its lists. */
import type { Card } from '@optcg/cards';
import { loadSet } from '@optcg/cards/browser';
import { useEffect, useState } from 'react';
import { FACES } from './course.ts';

const NONE: ReadonlyMap<string, Card> = new Map();

/** The lessons' cards, from their own sets only (`ST22-004` is in the file `ST-22`). */
export async function loadFaces(): Promise<ReadonlyMap<string, Card>> {
  const wanted = new Set(
    Object.values(FACES).flatMap((f) => [f.card, f.right].filter((c) => c.includes('-'))),
  );
  const sets = [...new Set([...wanted].map((id) => id.replace(/^([A-Z]+)(\d+)-.*$/, '$1-$2')))];
  const files = await Promise.all(sets.map((s) => loadSet(s)));
  return new Map(
    files.flatMap((f) => f.cards.filter((c) => wanted.has(c.id)).map((c) => [c.id, c] as const)),
  );
}

export function useFaces(): ReadonlyMap<string, Card> {
  const [cards, setCards] = useState(NONE);
  useEffect(() => {
    let live = true;
    void loadFaces().then(
      (all) => {
        if (live) setCards(all);
      },
      () => undefined, // without them the pages show their words
    );
    return () => {
      live = false;
    };
  }, []);
  return cards;
}
