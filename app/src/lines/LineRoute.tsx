/**
 * `/train/<deck>/lines/<lesson>`: one board lesson for a training deck's own lines (owner,
 * 2026-12-05). The board is the game's board on the real engine, with the lesson's card in the
 * decision panel (the tutorial's place), the coach hidden and the legal actions narrowed to the
 * step being taught. Lazy-loaded with the board.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Card } from '@optcg/cards';
import type { ProjectedView } from '@optcg/engine';
import { Footer } from '../Footer.tsx';
import { Header } from '../Header.tsx';
import { TRAINING_DECKS } from '../decks/training.ts';
import { Game } from '../play/game/Game.tsx';
import { loadCards } from '../play/setup/decks.ts';
import { navigate } from '../router.tsx';
import { lessonCardIds, lessonOf, lessonsFor, markFinished } from './index.ts';
import { LineRunner } from './runner.ts';
import '../play/play.css';
import '../tutorial/tutorial.css';
import './lines.css';

const parts = (path: string): { slug: string; lessonId: string } => {
  const seg = path.replace(/\/+$/, '').split('/').filter(Boolean);
  return { slug: seg[1] ?? '', lessonId: seg[3] ?? '' };
};

export default function LineRoute({ path }: { path: string }) {
  const { slug, lessonId } = parts(path);
  const deck = TRAINING_DECKS.find((d) => d.id === `training:${slug}`) ?? null;
  const lesson = deck ? lessonOf(deck.archetypeId, lessonId) : undefined;
  const [runner, setRunner] = useState<LineRunner | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = lesson ? `${lesson.title} · OPTCG Sim` : 'Lesson not found · OPTCG Sim';
  }, [lesson]);

  useEffect(() => {
    if (!deck || !lesson) return;
    let live = true;
    let made: LineRunner | null = null;
    loadCards(lessonCardIds(lesson)).then(
      (cards: Map<string, Card>) => {
        if (!live) return;
        made = new LineRunner({
          cards,
          lesson,
          onFinished: () => markFinished(deck.archetypeId, lesson.id),
        });
        setRunner(made);
      },
      (e: unknown) => live && setError(e instanceof Error ? e.message : String(e)),
    );
    return () => {
      live = false;
      made?.dispose();
    };
  }, [deck, lesson]);

  if (!deck || !lesson || error)
    return (
      <div className="shell">
        <Header />
        <main className="page" id="main" aria-labelledby="page-title" data-path={path}>
          <h1 id="page-title" tabIndex={-1}>
            {error ? 'The lesson could not start' : 'There is no lesson at this address'}
          </h1>
          <p role={error ? 'alert' : undefined}>
            {error ? `Nothing changed. ${error}` : 'The link may be old.'}
          </p>
          <p>
            <a
              href={deck ? `/train/${slug}` : '/train'}
              onClick={go(deck ? `/train/${slug}` : '/train')}
            >
              Back to training
            </a>
          </p>
        </main>
        <Footer />
      </div>
    );
  if (!runner)
    return (
      <div className="shell">
        <Header />
        <main
          className="page"
          id="main"
          aria-labelledby="page-title"
          aria-busy="true"
          data-path={path}
        >
          <h1 id="page-title" tabIndex={-1}>
            Loading the lesson…
          </h1>
        </main>
        <Footer />
      </div>
    );
  return <Run runner={runner} slug={slug} archetypeId={deck.archetypeId} />;
}

const go = (to: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  navigate(to);
};

function Run({
  runner,
  slug,
  archetypeId,
}: {
  runner: LineRunner;
  slug: string;
  archetypeId: string;
}) {
  useSyncExternalStore(runner.subscribe, runner.getVersion);
  const leave = () => {
    runner.dispose();
    navigate(`/train/${slug}`);
  };
  return (
    <Game
      key={`${runner.lesson.id}:${runner.attempt}`}
      ctl={runner.ctl}
      onNewGame={leave}
      onRematch={leave}
      onHome={leave}
      tutorialSlot={
        <LessonCard runner={runner} slug={slug} archetypeId={archetypeId} onLeave={leave} />
      }
    />
  );
}

/** Light the cards and zones the current stage names. */
function useLit(runner: LineRunner, view: ProjectedView) {
  useEffect(() => {
    const board = document.querySelector('.board');
    const stage = runner.current;
    if (!board || !stage) return;
    const lit: Element[] = [];
    const me = view.player;
    const opp = me === 'p1' ? 'p2' : 'p1';
    for (const l of stage.lit ?? []) {
      if ('zone' in l) {
        if (l.zone === 'stage') {
          // The Stage on the field (the card), or the empty Stage area.
          const on = view.zones[me].stage[0];
          const el = on
            ? board.querySelector(`[data-handle="${on.handle}"]`)
            : board.querySelector('[data-zid="stage"]');
          if (el) lit.push(el);
        } else lit.push(...board.querySelectorAll('[data-zone="hand"][data-item]'));
      } else {
        const seat = l.side === 'me' ? me : opp;
        for (const c of Object.values(view.zones[seat]).flat()) {
          if (c.card !== l.card) continue;
          const el = board.querySelector(`[data-handle="${c.handle}"]`);
          if (el) lit.push(el);
        }
      }
    }
    for (const el of lit) el.setAttribute('data-tutorial-lit', '');
    return () => {
      for (const el of lit) el.removeAttribute('data-tutorial-lit');
    };
  });
}

function LessonCard({
  runner,
  slug,
  archetypeId,
  onLeave,
}: {
  runner: LineRunner;
  slug: string;
  archetypeId: string;
  onLeave: () => void;
}) {
  useSyncExternalStore(runner.subscribe, runner.getVersion);
  useSyncExternalStore(runner.ctl.subscribe, runner.ctl.getVersion);
  const view = runner.ctl.view();
  const lesson = runner.lesson;
  const all = lessonsFor(archetypeId);
  const at = all.findIndex((l) => l.id === lesson.id);
  const next = all[at + 1];
  const textRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  useLit(runner, view);

  // Focus lands on the lesson text when the position starts, and on the way on when it is done.
  useEffect(() => {
    const t = setTimeout(() => textRef.current?.focus(), 150);
    return () => clearTimeout(t);
  }, [runner.focusSignal]);
  const done = runner.done;
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => nextRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [done]);

  const actions = runner.ctl.session.actionCount;
  useEffect(() => {
    runner.settle(actions);
  });

  return (
    <section
      className="tut-card line-card"
      aria-label="Lesson"
      data-testid="line-card"
      data-lesson={lesson.id}
      data-stage={runner.stage}
      data-done={done ? '' : undefined}
    >
      <div
        id="tutorial-text"
        className="tut-text"
        ref={textRef}
        tabIndex={-1}
        role="group"
        aria-labelledby="line-title"
      >
        <h3 id="line-title">
          Lesson {at + 1} of {all.length}: {lesson.title}
        </h3>
        {runner.stage === 0 && !done && (
          <>
            <p className="line-when">{lesson.when}</p>
            <p className="tut-intro">{lesson.intro}</p>
          </>
        )}
        <ol className="line-stages">
          {lesson.stages.map((s, i) => {
            const state = i < runner.stage ? 'done' : i === runner.stage ? 'now' : 'todo';
            return (
              <li key={i} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>
                <span className="line-mark" aria-hidden="true">
                  {state === 'done' ? '✓' : i + 1}
                </span>
                <span>
                  <span className="sr-only">
                    {state === 'done' ? 'Done: ' : state === 'now' ? 'Now: ' : 'Later: '}
                  </span>
                  {/* Only the step in hand is written out: the choices below need the room. */}
                  {state === 'now' ? s.prompt : `${s.prompt.split(/[:,.]/)[0]}.`}
                  {state === 'now' && !runner.notice && <span className="line-why"> {s.why}</span>}
                </span>
              </li>
            );
          })}
        </ol>
        {done && (
          <p className="tut-notice good" data-testid="line-done">
            <b>Lesson complete.</b> {lesson.outro}
          </p>
        )}
      </div>
      {!done && runner.notice && (
        <p className="tut-notice" data-testid="line-notice">
          {runner.notice}
        </p>
      )}
      <div className="tut-actions">
        <button
          type="button"
          className="btn small"
          data-testid="line-restart"
          onClick={() => runner.restart()}
        >
          Start again
        </button>
        <span className="grow" />
        {done && next && (
          <button
            type="button"
            className="btn small primary"
            ref={nextRef}
            data-testid="line-next"
            onClick={() => {
              runner.dispose();
              navigate(`/train/${slug}/lines/${next.id}`);
            }}
          >
            Next lesson <kbd aria-hidden="true">Enter</kbd>
          </button>
        )}
        {done && !next && (
          <button
            type="button"
            className="btn small primary"
            ref={nextRef}
            data-testid="line-next"
            onClick={onLeave}
          >
            Back to training <kbd aria-hidden="true">Enter</kbd>
          </button>
        )}
        {!(done && !next) && (
          <button type="button" className="btn small" onClick={onLeave}>
            Leave lesson
          </button>
        )}
      </div>
    </section>
  );
}
