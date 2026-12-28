/**
 * My games (design 2026-12-28): the last games to review, and beside them what to work on, the record
 * and the lessons done. Every game, with filters, export and delete, is History.tsx (`?all=1`); every
 * number is on Progress.
 */
import { useEffect, useMemo, useState } from 'react';
import type { Card } from '@optcg/cards';
import { CardFace } from '../art/index.ts';
import { LESSONS } from '../learn/lessons.ts';
import { recordWords } from '../train/model.ts';
import { recordsWith } from '../play/faceoff/model.ts';
import { leadersOf } from '../play/review/restore.ts';
import { loadCards } from '../play/setup/decks.ts';
import { getStore } from '../store/index.ts';
import { isDone, lessonInfo } from '../progress/derive.ts';
import { recommend } from '../progress/recommend.ts';
import { useProgressData } from '../progress/useProgressData.ts';
import { Link } from '../router.tsx';
import { gameLine, RESULT_WORD, rowLabel, turningPoints, type Row } from './model.ts';
import './history.css';

const LAST = 5;

export function MyGames() {
  const data = useProgressData();
  const [today] = useState(() => Date.now());
  const { input, lethal } = data;
  useEffect(() => {
    document.title = 'My games · OPTCG Sim';
  }, []);

  const rows = useMemo(
    () =>
      [...input.games]
        .sort((a, b) => b.meta.endedAt - a.meta.endedAt)
        .slice(0, LAST)
        .map((g): Row => ({
          id: g.id,
          meta: g.meta,
          review: input.reviews.get(g.id),
          stale: undefined,
        })),
    [input],
  );
  // The other side's Leader is in each game's record, not in its summary.
  const [leaders, setLeaders] = useState<ReadonlyMap<string, Card>>(new Map());
  useEffect(() => {
    let alive = true;
    void (async () => {
      const ids = new Map<string, string>();
      for (const r of rows) {
        const game = await getStore().getGame(r.id);
        const id = game && leadersOf(game.record)[r.meta.me === 'p1' ? 'p2' : 'p1'];
        if (id) ids.set(r.id, id);
      }
      const cards = await loadCards(ids.values());
      if (alive)
        setLeaders(
          new Map(
            [...ids].flatMap(([g, id]) => {
              const card = cards.get(id);
              return card ? [[g, card] as const] : [];
            }),
          ),
        );
    })().catch(() => undefined); // rows without pictures, then
    return () => {
      alive = false;
    };
  }, [rows]);

  const rec = useMemo(() => recommend({ ...input, lethal }, today), [input, lethal, today]);
  const total = useMemo(() => {
    const sum = { won: 0, lost: 0, drawn: 0 };
    for (const r of recordsWith(input.games).values()) {
      sum.won += r.won;
      sum.lost += r.lost;
      sum.drawn += r.drawn;
    }
    return sum;
  }, [input]);
  const done = useMemo(
    () => LESSONS.filter((l) => isDone(lessonInfo(l.code, input).status)).length,
    [input],
  );

  return (
    <main className="page my-games" id="main" aria-labelledby="my-games-h">
      <h1 id="my-games-h" tabIndex={-1}>
        My games
      </h1>
      {!data.ready ? (
        <p aria-busy="true">Loading your games…</p>
      ) : (
        <div className="mg">
          <section aria-label="Last games">
            {rows.length === 0 ? (
              <div data-testid="history-empty">
                <p>No games yet: play a game and its review appears here.</p>
                <p>
                  <Link className="btn primary" to="/">
                    Play a game
                  </Link>
                </p>
              </div>
            ) : (
              <>
                <ul className="mg-rows" data-testid="last-games">
                  {rows.map((r) => {
                    const leader = leaders.get(r.id);
                    return (
                      <li key={r.id} data-game={r.id}>
                        <span className="mg-thumb" aria-hidden="true">
                          {leader && <CardFace card={leader} plates={false} />}
                        </span>
                        <b className={`mg-result ${RESULT_WORD(r.meta).toLowerCase()}`}>
                          {RESULT_WORD(r.meta)}
                        </b>
                        <div className="mg-what">
                          <b>{gameLine(r.meta, today).against}</b>
                          <span>{gameLine(r.meta, today).facts}</span>
                        </div>
                        <span className="mg-points">{turningPoints(r)}</span>
                        <Link
                          className="btn"
                          to={`/reviews/${encodeURIComponent(r.id)}`}
                          aria-label={rowLabel(r)}
                        >
                          Review
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <p>
                  <Link to="/reviews?all=1">Every game</Link>
                </p>
              </>
            )}
          </section>
          <aside className="mg-side" aria-label="Your progress">
            <div>
              <p className="muted">{rec.kind === 'done' ? 'Lessons' : 'Work on'}</p>
              <h2>{rec.title}</h2>
              <p className="muted">{rec.reason}</p>
              {rec.lessonId && (
                <Link
                  className={`btn${rows.length ? ' primary' : ''}`}
                  to={`/learn/${rec.lessonId}`}
                >
                  Start the lesson
                </Link>
              )}
            </div>
            <div>
              <p className="muted">All games</p>
              <h2>{recordWords(total)}</h2>
            </div>
            <div>
              <p className="muted">Lessons</p>
              <h2>
                {done} of {LESSONS.length}
              </h2>
            </div>
            <p>
              <Link to="/progress">All my progress</Link>
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
