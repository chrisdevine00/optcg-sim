/**
 * `/meta` (design 2026-12-28): the tournament decks by their share of the lists, with your record
 * against each, its guide and a game against it. Where the numbers come from is under the table; a
 * deck's tier, dates and card automation are on its guide. M opens the matchup grid.
 */
import { useEffect, useMemo } from 'react';
import { LibraryTabs } from '../decks/LibraryTabs.tsx';
import { recordsAgainst } from '../play/faceoff/model.ts';
import { Link, navigate } from '../router.tsx';
import { useGames } from '../store/useGames.ts';
import { recordWords } from '../train/model.ts';
import { colorWords, countingMethod, header, tiles } from './model.ts';
import './meta.css';

const DECKS = tiles().sort((a, b) => b.metaShare - a.metaShare);

export default function MetaRoute({ path }: { path: string }) {
  const games = useGames();
  const recs = useMemo(() => (games ? recordsAgainst(games) : null), [games]);
  useEffect(() => {
    document.title = 'Meta · OPTCG Sim';
    document.getElementById('page-title')?.focus();
  }, []);

  // M opens the matchup grid, unless the player is typing or choosing in a control.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'm' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      e.preventDefault();
      navigate('/meta/matchups');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <main className="page lib meta" id="main" aria-labelledby="page-title" data-path={path}>
      <h1 id="page-title" className="sr-only" tabIndex={-1}>
        Meta
      </h1>
      <LibraryTabs current="meta" />
      <div className="meta-top">
        <p className="muted">{DECKS.length} decks, by share of tournament lists.</p>
        <Link to="/meta/matchups" aria-keyshortcuts="M">
          Matchup grid
        </Link>
      </div>
      <table className="meta-decks">
        <caption className="sr-only">Tournament decks</caption>
        <thead>
          <tr>
            <th scope="col">Leader</th>
            <th scope="col">Color</th>
            <th scope="col" className="num">
              Share
            </th>
            <th scope="col">Your record</th>
            <th scope="col">
              <span className="sr-only">Links</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {DECKS.map((t) => (
            <tr key={t.archetypeId}>
              <th scope="row">{t.name}</th>
              <td>
                {t.colors.map((c) => (
                  <i key={c} className={`meta-dot opt-${c.toLowerCase()}`} aria-hidden="true" />
                ))}
                {colorWords(t.colors)}
              </td>
              <td className="num">{t.metaShare}%</td>
              <td className="muted">{recs ? recordWords(recs.get(t.archetypeId)) : ''}</td>
              <td className="meta-links">
                <Link
                  to={`/meta/${t.leaderId}`}
                  aria-label={`${t.guide ? 'Guide' : 'Guide pending'}: ${t.name}`}
                >
                  {t.guide ? 'Guide' : 'Guide pending'}
                </Link>
                {t.deckId && (
                  <Link
                    to={`/play?p2=${encodeURIComponent(t.deckId)}`}
                    aria-label={`Play against it: ${t.name}`}
                  >
                    Play against it
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <details className="meta-how">
        <summary>How this is counted</summary>
        <p>{header()}</p>
        <p>{countingMethod()}</p>
      </details>
    </main>
  );
}
