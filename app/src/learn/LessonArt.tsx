/** A lesson's card, as decoration: the art says nothing the words beside it do not. */
import type { Card } from '@optcg/cards';
import { loadSet } from '@optcg/cards/browser';
import { useEffect, useState } from 'react';
import { CardFace } from '../art/index.ts';
import { FACES } from './course.ts';

const NONE: ReadonlyMap<string, Card> = new Map();

export function useFaces(): ReadonlyMap<string, Card> {
  const [cards, setCards] = useState(NONE);
  useEffect(() => {
    let live = true;
    const wanted = new Set(Object.values(FACES).map((f) => f.card));
    const sets = [...new Set([...wanted].map((id) => id.split('-')[0]!))];
    void Promise.all(sets.map((s) => loadSet(s))).then(
      (files) => {
        const all = files.flatMap((f) => f.cards.filter((c) => wanted.has(c.id)));
        if (live) setCards(new Map(all.map((c) => [c.id, c])));
      },
      () => undefined, // without them the pages show their words
    );
    return () => {
      live = false;
    };
  }, []);
  return cards;
}

export function LessonArt({ code, cards }: { code: string; cards: ReadonlyMap<string, Card> }) {
  const card = cards.get(FACES[code]?.card ?? '');
  return (
    <span className="ln-art" aria-hidden="true">
      {card && <CardFace card={card} plates={false} />}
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
