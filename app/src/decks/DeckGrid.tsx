/**
 * The Decks page's decks (design 2026-12-28): every deck as its Leader's card, favorites first, with
 * the star, your record with it, Play and Edit. The card opens the deck's preview. Setup and friend
 * play keep the list of DeckFinder.tsx; the rows are the same.
 */
import { useMemo, useState, type ReactNode } from 'react';
import type { Card } from '@optcg/cards';
import { CardFace } from '../art/index.ts';
import { deckWords, recordsWith } from '../play/faceoff/model.ts';
import type { DeckOption } from '../play/setup/decks.ts';
import { Link } from '../router.tsx';
import { useGames } from '../store/useGames.ts';
import { recordWords } from '../train/model.ts';
import { DeckName } from './DeckName.tsx';
import { DeckArt } from './DeckArt.tsx';
import { DeckKinds, useDeckFilter } from './deck-filter.tsx';
import type { FinderRow } from './DeckFinder.tsx';
import { FavoriteButton } from './FavoriteButton.tsx';
import { getFavorites } from './favorites.ts';
import { deckTitle } from './names.ts';
import { renameDeck } from './store.ts';
import { PreviewButton } from './PreviewButton.tsx';

export function DeckGrid({
  rows,
  cards,
  edit,
  head,
}: {
  rows: FinderRow[];
  cards: ReadonlyMap<string, Card> | null;
  /** The row's Edit: a saved deck opens in the builder, a shipped list as a copy. */
  edit: (row: FinderRow) => ReactNode;
  head: ReactNode;
}) {
  // As they were when the page opened: a press on a star does not move the deck from under it.
  const [favorites] = useState(getFavorites);
  const [renaming, setRenaming] = useState<string | null>(null);
  const games = useGames();
  const recs = useMemo(() => (games ? recordsWith(games) : null), [games]);
  const ordered = useMemo(() => {
    const first = favorites.flatMap((id) => rows.find((r) => r.id === id) ?? []);
    return [...first, ...rows.filter((r) => !first.includes(r))];
  }, [favorites, rows]);
  const { find, setFind, only, setOnly, found, shown, groups } = useDeckFilter(ordered);

  const rowOf = new Map(rows.map((r) => [r.id, r]));
  const actions = (d: DeckOption) => (
    <>
      <Link className="btn primary" to={`/play?p1=${encodeURIComponent(d.id)}`}>
        Play
      </Link>
      {edit(rowOf.get(d.id)!)}
    </>
  );
  const words = (d: DeckOption) =>
    [deckWords(d, cards ?? undefined).build, recs ? recordWords(recs.get(d.id)) : '']
      .filter(Boolean)
      .join(' · ');
  const among = shown.flatMap((r) => r.option ?? []);

  return (
    <>
      <div className="lib-bar">
        <input
          type="search"
          className="input"
          aria-label="Find a deck"
          placeholder="Leader, color or ST number"
          value={find}
          onChange={(e) => setFind(e.target.value)}
        />
        {head}
      </div>
      <DeckKinds groups={groups} only={only} found={found} onPick={setOnly} />
      <p className="sr-only" role="status" data-testid="deck-count">
        {shown.length === rows.length
          ? `${rows.length} decks`
          : `${shown.length} of ${rows.length} decks`}
      </p>
      <ul className="deck-grid" aria-label="Decks">
        {shown.map((r) => {
          const leader = r.leader ? cards?.get(r.leader) : undefined;
          const said = r.option
            ? deckWords(r.option, cards ?? undefined)
            : { name: r.name, build: '' };
          const title = r.option ? deckTitle(r.option) : r.name;
          const face = leader ? (
            <DeckArt id={r.id}>
              <CardFace card={leader} plates={false} />
            </DeckArt>
          ) : null;
          return (
            <li
              key={r.id}
              className={`deck-tile${r.group === 'yours' ? ' deck-card' : ''}`}
              data-deck={r.id}
            >
              {r.option ? (
                <PreviewButton
                  deck={r.option}
                  className="deck-tile-art"
                  among={among}
                  words={words}
                  actions={actions}
                >
                  {face}
                </PreviewButton>
              ) : (
                <span className="deck-tile-art" />
              )}
              <div className="deck-tile-top">
                <h2>{r.group === 'yours' && !said.build ? r.sub : said.name}</h2>
                {r.option && <FavoriteButton deckId={r.id} title={title} />}
              </div>
              {r.group === 'yours' ? (
                <DeckName
                  name={r.name}
                  editing={renaming === r.id}
                  onEditing={(on) => setRenaming(on ? r.id : null)}
                  onRename={(name) => renameDeck(r.id, name)}
                />
              ) : (
                <p>{said.build || ' '}</p>
              )}
              {r.group === 'starter' && r.status && !r.status.ok && (
                <p className="deck-status">{r.status.text}</p>
              )}
              {r.status?.ok === false ? (
                <p className="danger deck-status">{r.status.text}</p>
              ) : (
                <p>{recs ? recordWords(recs.get(r.id)) : ' '}</p>
              )}
              <div className="deck-tile-ctl">
                {r.option && (
                  <Link
                    className="btn"
                    to={`/play?p1=${encodeURIComponent(r.id)}`}
                    aria-label={`Play: ${title}`}
                  >
                    Play
                  </Link>
                )}
                {edit(r)}
              </div>
              {r.group === 'training' && (
                <Link
                  className="deck-tile-plans"
                  to={`/train/${r.id.replace(/^training:/, '')}`}
                  aria-label={`Matchup plans: ${title}`}
                >
                  Matchup plans
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && <p className="muted">No deck matches “{find}”.</p>}
    </>
  );
}
