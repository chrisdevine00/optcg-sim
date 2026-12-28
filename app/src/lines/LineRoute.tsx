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
import { Step, useGuide, useStepFocus } from '../guide/Guide.tsx';
import { appProgress } from '../progress/store.ts';
import { navigate } from '../router.tsx';
import { lessonCardIds, lessonOf, lessonsFor, markFinished } from './index.ts';
import { LineRunner } from './runner.ts';
import '../play/play.css';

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
          onFinished: () => {
            markFinished(deck.archetypeId, lesson.id);
            void appProgress()
              .recordScene(`line:${deck.archetypeId}/${lesson.id}`)
              .catch(() => undefined);
          },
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
  const guide = useGuide(() => (
    <LessonCard runner={runner} slug={slug} archetypeId={archetypeId} onLeave={leave} />
  ));
  return (
    <Game
      key={`${runner.lesson.id}:${runner.attempt}`}
      ctl={runner.ctl}
      onNewGame={leave}
      onRematch={() => runner.restart()}
      onHome={leave}
      guide={guide}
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

  const done = runner.done;
  useStepFocus(textRef, nextRef, `${runner.focusSignal}`, done);

  const actions = runner.ctl.session.actionCount;
  useEffect(() => {
    runner.settle(actions);
  });

  const stage = runner.current;
  return (
    <Step
      label="Lesson"
      title={lesson.title}
      titleId="line-title"
      textId="tutorial-text"
      textRef={textRef}
      pips={{ n: lesson.stages.length, at: runner.stage, done }}
      attrs={{
        'data-testid': 'line-card',
        'data-lesson': lesson.id,
        'data-stage': runner.stage,
        'data-done': done ? '' : undefined,
      }}
      more={
        <>
          {runner.stage === 0 && <p>{lesson.intro}</p>}
          <p>{stage?.why}</p>
        </>
      }
      prompt={stage?.prompt}
      notice={runner.notice}
      noticeId="line-notice"
      good={done ? lesson.outro : null}
      goodId="line-done"
      burst={done ? 'Got it!' : null}
      next={
        done && (
          <button
            type="button"
            className="btn primary"
            ref={nextRef}
            data-testid="line-next"
            onClick={() => {
              if (!next) return onLeave();
              runner.dispose();
              navigate(`/train/${slug}/lines/${next.id}`);
            }}
          >
            {next ? 'Next lesson' : 'Back to training'}
          </button>
        )
      }
      actions={
        <button
          type="button"
          className="btn small"
          data-testid="line-restart"
          onClick={() => runner.restart()}
        >
          Start again
        </button>
      }
      leave={{ label: 'Leave lesson', onClick: onLeave }}
    />
  );
}
