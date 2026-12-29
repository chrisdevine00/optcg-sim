/**
 * `/learn/<lesson>/play`: a lesson's scenes, one after another on the mat. `?scene=` opens one of them;
 * otherwise the first one not yet played. Each is saved the moment its aim is met.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Card } from '@optcg/cards';
import { Footer } from '../Footer.tsx';
import { Step, useGuide, useStepFocus } from '../guide/Guide.tsx';
import { Header } from '../Header.tsx';
import { LESSONS, type Lesson } from '../learn/lessons.ts';
import { lessonCardIds } from '../lines/index.ts';
import { LineRunner, shortBy } from '../lines/runner.ts';
import { Game } from '../play/game/Game.tsx';
import { loadCards } from '../play/setup/decks.ts';
import { appProgress } from '../progress/store.ts';
import { Link, navigate, replace } from '../router.tsx';
import { sceneKey } from './ids.ts';
import { scenesFor } from './scenes.ts';
import '../play/play.css';

interface Ready {
  cards: Map<string, Card>;
  /** The scene to start with. */
  first: number;
}

export default function SceneRoute({ path }: { path: string }) {
  const code = decodeURIComponent(path.split('/').filter(Boolean)[1] ?? '').split('-')[0]!;
  const lesson = LESSONS.find((l) => l.code === code);
  const scenes = scenesFor(code);
  const [ready, setReady] = useState<Ready | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = lesson ? `${lesson.title} · OPTCG Sim` : 'Lesson not found · OPTCG Sim';
    const list = scenesFor(code);
    if (!lesson || list.length === 0) return;
    let live = true;
    const asked = new URLSearchParams(window.location.search).get('scene');
    void Promise.all([
      loadCards(list.flatMap(lessonCardIds)),
      appProgress()
        .get()
        .catch(() => null),
    ]).then(
      ([cards, progress]) => {
        if (!live) return;
        const wanted = asked === 'first' ? 0 : list.findIndex((s) => s.id === asked);
        const open = list.findIndex((s) => !progress?.scenes?.[sceneKey(code, s.id)]);
        setReady({ cards, first: Math.max(0, wanted >= 0 ? wanted : open) });
      },
      (e: unknown) => live && setError(e instanceof Error ? e.message : String(e)),
    );
    return () => {
      live = false;
    };
  }, [code, lesson]);

  if (lesson && scenes.length > 0 && ready) return <Scenes lesson={lesson} {...ready} />;
  const missing = !lesson || scenes.length === 0;
  return (
    <div className="shell">
      <Header />
      <main
        className="page"
        id="main"
        aria-labelledby="page-title"
        aria-busy={(!missing && !error) || undefined}
        data-path={path}
      >
        <h1 id="page-title" tabIndex={-1}>
          {missing
            ? 'Nothing to play here'
            : error
              ? 'The lesson could not start'
              : 'Setting up the board…'}
        </h1>
        {error && <p role="alert">Nothing changed. {error}</p>}
        {(missing || error) && (
          <p>
            <Link to="/learn">Back to Learn</Link>
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
}

function Scenes({ lesson, cards, first }: { lesson: Lesson } & Ready) {
  const scenes = scenesFor(lesson.code);
  const [at, setAt] = useState(first);
  const scene = scenes[at]!;
  const [runner, setRunner] = useState<LineRunner | null>(null);
  // Made and put away in the effect: StrictMode runs it twice.
  useEffect(() => {
    let made: LineRunner | null = null;
    let live = true;
    queueMicrotask(() => {
      if (!live) return;
      made = new LineRunner({
        cards,
        lesson: scene,
        onFinished: () =>
          void appProgress()
            .recordScene(sceneKey(lesson.code, scene.id))
            .catch(() => undefined), // storage is blocked: the scene still ends
      });
      setRunner(made);
    });
    return () => {
      live = false;
      made?.dispose();
    };
  }, [cards, scene, lesson.code]);
  if (!runner || runner.lesson !== scene) return <main className="page" aria-busy="true" />;
  return <Run key={scene.id} lesson={lesson} runner={runner} at={at} go={setAt} />;
}

interface RunProps {
  lesson: Lesson;
  runner: LineRunner;
  at: number;
  go: (n: number) => void;
}

function Run(p: RunProps) {
  const { runner, lesson } = p;
  useSyncExternalStore(runner.subscribe, runner.getVersion);
  const leave = () => navigate(`/learn/${lesson.id}`);
  const guide = useGuide(() => <SceneCard {...p} onLeave={leave} />);
  return (
    <Game
      key={runner.attempt}
      ctl={runner.ctl}
      onNewGame={leave}
      onRematch={() => runner.restart()}
      onHome={leave}
      guide={guide}
    />
  );
}

const PRAISE = ['Nice!', 'Got it!', 'Well played!'];

function SceneCard({ lesson, runner, at, go, onLeave }: RunProps & { onLeave: () => void }) {
  useSyncExternalStore(runner.subscribe, runner.getVersion);
  const count = scenesFor(lesson.code).length;
  const last = at === count - 1;
  const scene = runner.lesson;
  const stage = scene.stages[0]!;
  const { done, missed } = runner;
  const textRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  useStepFocus(textRef, nextRef, `${runner.attempt}`, done || missed !== null);
  useEffect(() => {
    if (done && last) void import('../learn/LearnRoute.tsx').catch(() => undefined);
  }, [done, last]);
  const actions = runner.ctl.session.actionCount;
  useEffect(() => {
    runner.settle(actions);
  });
  const short = shortBy(runner.duel);
  // (What was finished takes the place of the mat: Back goes to where the lesson was started.)
  const finish = () => {
    window.scrollTo(0, 0);
    replace(`/learn/${lesson.id}/done`, { fresh: true });
  };

  return (
    <Step
      label={`Lesson: ${lesson.title}`}
      title={scene.title}
      titleId="scene-title"
      textId="scene-text"
      textRef={textRef}
      pips={{ n: count, at, done }}
      attrs={{
        'data-testid': 'scene-card',
        'data-scene': sceneKey(lesson.code, scene.id),
        'data-state': done ? 'done' : missed ? 'missed' : 'playing',
      }}
      fact={scene.fact}
      more={
        done ? (
          <p>{scene.outro}</p>
        ) : missed && short ? (
          <p>{missed}</p>
        ) : missed ? undefined : (
          <p>{scene.intro}</p>
        )
      }
      prompt={stage.prompt}
      verdict={
        done
          ? {
              ok: true,
              word: PRAISE[at % PRAISE.length]!,
              duel: runner.duel,
              line: scene.won,
              id: 'scene-done',
            }
          : missed
            ? {
                ok: false,
                word: 'Not yet',
                duel: runner.duel,
                line: short ? `${short} short.` : missed,
                id: 'scene-missed',
              }
            : null
      }
      hint={
        !done && !missed && !runner.tip
          ? { label: 'Hint', testId: 'scene-hint', onClick: () => runner.showTip() }
          : null
      }
      tip={runner.tip && stage.why}
      tipId="scene-tip"
      next={
        done ? (
          <button
            type="button"
            className="btn primary"
            ref={nextRef}
            data-testid="scene-next"
            onClick={() => (last ? finish() : go(at + 1))}
          >
            Next
          </button>
        ) : (
          missed && (
            <button
              type="button"
              className="btn primary"
              ref={nextRef}
              data-testid="scene-retry"
              onClick={() => runner.restart()}
            >
              Try again
            </button>
          )
        )
      }
      ways={
        missed
          ? []
          : [{ label: done ? 'Play it again' : 'Start over', onClick: () => runner.restart() }]
      }
      leave={{ label: 'Leave', onClick: onLeave }}
    />
  );
}
