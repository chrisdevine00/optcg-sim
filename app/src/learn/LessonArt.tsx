/** A lesson's card, as decoration: the art says nothing the words beside it do not. */
import type { Card } from '@optcg/cards';
import { loadSet } from '@optcg/cards/browser';
import { useEffect, useState } from 'react';
import { CardFace } from '../art/index.ts';
import { FACES } from './course.ts';

const NONE: ReadonlyMap<string, Card> = new Map();

/** The lessons' cards, from their own sets only (`ST22-004` is in the file `ST-22`). */
export async function loadFaces(): Promise<ReadonlyMap<string, Card>> {
  const wanted = new Set(Object.values(FACES).map((f) => f.card));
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

/** `onShown` marks the page's main picture (CardFace); `load` holds the others back until it is there. */
export function LessonArt({
  code,
  cards,
  load = true,
  onShown,
}: {
  code: string;
  cards: ReadonlyMap<string, Card>;
  load?: boolean;
  onShown?: () => void;
}) {
  const card = cards.get(FACES[code]?.card ?? '');
  return (
    <span className="ln-art" aria-hidden="true">
      {card && <CardFace card={card} plates={false} load={load} onShown={onShown} />}
    </span>
  );
}

/** One mark per scene, filled as they are played. */
export function Pips({ done, of }: { done: number; of: number }) {
  return (
    <span className="ln-pips" aria-hidden="true">
      {Array.from({ length: of }, (_, i) => (
        <i key={i} className={i < done ? 'on' : undefined} />
      ))}
    </span>
  );
}
