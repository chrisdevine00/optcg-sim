/**
 * `/learn/<lesson>/play`: a lesson's scenes, one after another on the mat. `?scene=` opens one of them;
 * otherwise the first one not yet played. Each is saved the moment its aim is met.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { Card } from '@optcg/cards';
import { DRILL_NAMES } from '../drills/types.ts';
import { Footer } from '../Footer.tsx';
import { Step, useGuide, useStepFocus } from '../guide/Guide.tsx';
import { Header } from '../Header.tsx';
import { LESSONS, type Lesson } from '../learn/lessons.ts';
import { lessonCardIds } from '../lines/index.ts';
import { LineRunner } from '../lines/runner.ts';
import { Game } from '../play/game/Game.tsx';
import { loadCards } from '../play/setup/decks.ts';
import { EXIT } from '../progress/exit.ts';
import { appProgress } from '../progress/store.ts';
import { Link, navigate } from '../router.tsx';
import { SCENE_IDS, sceneKey } from './ids.ts';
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

/** Where the last scene leads: the lesson's drill, or the next lesson. */
function onward(lesson: Lesson): { label: string; to: string } {
  const rule = EXIT[lesson.code];
  if (rule?.kind === 'drill')
    return { label: `Drill: ${DRILL_NAMES[rule.drill]}`, to: `/drills/${rule.drill}` };
  const next = LESSONS[LESSONS.indexOf(lesson) + 1];
  if (!next) return { label: 'Back to Learn', to: '/learn' };
  return {
    label: `Next: ${next.title}`,
    to: SCENE_IDS[next.code] ? `/learn/${next.id}/play` : `/learn/${next.id}`,
  };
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
  const actions = runner.ctl.session.actionCount;
  useEffect(() => {
    runner.settle(actions);
  });
  const way = useMemo(() => onward(lesson), [lesson]);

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
      more={<p>{scene.intro}</p>}
      prompt={stage.prompt}
      notice={missed ?? runner.notice}
      noticeId="scene-missed"
      good={done ? scene.outro : null}
      goodId="scene-done"
      burst={done ? PRAISE[at % PRAISE.length] : null}
      extra={
        !done &&
        runner.tip && (
          <p className="g-tip" data-testid="scene-tip">
            {stage.why}
          </p>
        )
      }
      next={
        done ? (
          <button
            type="button"
            className="btn primary"
            ref={nextRef}
            data-testid="scene-next"
            onClick={() => (last ? navigate(way.to) : go(at + 1))}
          >
            {last ? way.label : 'Next'}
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
      actions={
        <>
          {!done && !runner.tip && (
            <button
              type="button"
              className={missed ? 'btn small' : 'btn small g-keep'}
              data-testid="scene-hint"
              onClick={() => runner.showTip()}
            >
              Hint
            </button>
          )}
          {!missed && (
            <button type="button" className="btn small" onClick={() => runner.restart()}>
              {done ? 'Play it again' : 'Start over'}
            </button>
          )}
        </>
      }
      leave={{ label: 'Leave', onClick: onLeave }}
    />
  );
}
