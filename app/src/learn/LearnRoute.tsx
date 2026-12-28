/**
 * `/learn`, the course: what to play next, then every lesson as a card on its stage's path, then the
 * drills and the main deck's lines. Everything is untimed; nothing here gates anything.
 */
import type { Card } from '@optcg/cards';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { TRAINING_DECKS } from '../decks/training.ts';
import { DRILL_NAMES, DRILL_SLUGS } from '../drills/types.ts';
import { lessonsFor } from '../lines/index.ts';
import {
  accuracySeries,
  isDone,
  lessonInfo,
  type DeriveInput,
  type LessonInfo,
} from '../progress/derive.ts';
import { nextUnfinished, recommend, startedLesson } from '../progress/recommend.ts';
import { useProgressData } from '../progress/useProgressData.ts';
import { Link } from '../router.tsx';
import { loadProgress, STEP_COUNT } from '../tutorial/progress.ts';
import { drillWords, FACES, nextAct, type Act } from './course.ts';
import { LessonArt, Pips, useFaces } from './LessonArt.tsx';
import { LESSONS, type Lesson } from './lessons.ts';
import { StatusChip } from './StatusChip.tsx';
import './learn.css';

export const stagesOf = (
  lessons: readonly Lesson[] = LESSONS,
): { name: string; lessons: Lesson[] }[] => {
  const out: { name: string; lessons: Lesson[] }[] = [];
  for (const l of lessons) {
    const last = out.at(-1);
    if (last && last.name === l.stage) last.lessons.push(l);
    else out.push({ name: l.stage, lessons: [l] });
  }
  return out;
};

/** "Stage 1 — First game (rules)" as a heading: "First game". */
export const stageTitle = (name: string): string =>
  name.replace(/^Stage \d+\s*[—–:-]\s*/, '').replace(/\s*\(.*\)$/, '');

interface Next {
  lesson: Lesson;
  title: string;
  words: string;
  act: Act;
}

/** What "Continue" goes to: a tutorial or a lesson left open, then what your games say, then the course. */
export function nextUp(
  input: DeriveInput,
  rec: ReturnType<typeof recommend>,
  tutorialStep: number | null,
): Next | null {
  const byCode = (code: string | null) => LESSONS.find((l) => l.code === code);
  if (tutorialStep !== null)
    return {
      lesson: LESSONS[0]!,
      title: 'The tutorial',
      words: `Step ${tutorialStep + 1} of ${STEP_COUNT}.`,
      act: { label: 'Continue', to: '/tutorial' },
    };
  const started = startedLesson(input);
  const lesson =
    started ?? (rec.kind === 'flags' ? byCode(rec.lesson) : undefined) ?? nextUnfinished(input)[0];
  if (!lesson) return null;
  const info = lessonInfo(lesson.code, input);
  const first = lesson.code === 'L01' || lesson.code === 'L02';
  return {
    lesson,
    title: first ? 'Play the tutorial' : lesson.title,
    words:
      !started && rec.kind === 'flags' && rec.lesson === lesson.code
        ? rec.reason
        : first
          ? 'Eight short steps on a real board, from the zones to your first win.'
          : FACES[lesson.code]!.line,
    act: first ? { label: 'Start', to: '/tutorial' } : nextAct(lesson, info),
  };
}

/** How long the lessons' pictures wait for the one at the top: past this, a slow host holds up nothing. */
const TOP_ART_MS = 2500;

export default function LearnRoute({ path }: { path: string }) {
  const data = useProgressData();
  const cards = useFaces();
  const [today] = useState(() => Date.now());
  const [tutorial] = useState(() =>
    typeof window === 'undefined' ? null : (loadProgress()?.step ?? null),
  );
  const stages = useMemo(() => stagesOf(), []);
  useEffect(() => {
    document.title = 'Learn · OPTCG Sim';
    document.getElementById('page-title')?.focus();
  }, []);

  const rec = useMemo(
    () => recommend({ ...data.input, lethal: data.lethal }, today),
    [data.input, data.lethal, today],
  );
  const next = useMemo(() => nextUp(data.input, rec, tutorial), [data.input, rec, tutorial]);
  const infos = useMemo(
    () => new Map(LESSONS.map((l) => [l.code, lessonInfo(l.code, data.input)])),
    [data.input],
  );
  // The top picture has the connection to itself. Asked for together, 27 scans of about 190 KB shared
  // it, and the largest one on the page came among the last (Lighthouse, 2026-12-28: 81).
  const [topArt, setTopArt] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTopArt(true), TOP_ART_MS);
    return () => clearTimeout(t);
  }, []);
  // (Two frames on, it has been drawn: the others' downloads and decoding cannot delay that.)
  const topArtShown = useCallback(
    () => requestAnimationFrame(() => requestAnimationFrame(() => setTopArt(true))),
    [],
  );
  const doneIn = (ls: readonly Lesson[]) =>
    ls.filter((l) => isDone(infos.get(l.code)!.status)).length;
  const done = doneIn(LESSONS);

  return (
    <main
      className="page learn-hub"
      id="main"
      aria-labelledby="page-title"
      data-path={path}
      aria-busy={!data.ready || undefined}
    >
      <h1 id="page-title" tabIndex={-1}>
        Learn
      </h1>
      {!data.ready ? (
        <p role="status">Loading your progress…</p>
      ) : (
        <>
          <section className="lh-next" aria-labelledby="lh-next" data-testid="learn-next">
            {next ? (
              <>
                <LessonArt code={next.lesson.code} cards={cards} onShown={topArtShown} />
                <div>
                  <h2 id="lh-next">{next.title}</h2>
                  <p>{next.words}</p>
                  <Link className="btn primary" to={next.act.to}>
                    {next.act.label}
                  </Link>
                </div>
              </>
            ) : (
              <div>
                <h2 id="lh-next">Every lesson is finished</h2>
                <p>Your reviewed games show what to sharpen next.</p>
                <Link className="btn primary" to="/progress">
                  See your progress
                </Link>
              </div>
            )}
            <div className="lh-total" data-testid="learn-total">
              <span>
                <b>{done}</b> of {LESSONS.length} lessons done
              </span>
              <progress value={done} max={LESSONS.length} aria-label="Lessons done" />
            </div>
          </section>

          {stages.map((st, i) => (
            <section key={st.name} aria-labelledby={`lh-stage-${i}`} className="lh-stage">
              <h2 id={`lh-stage-${i}`}>
                {stageTitle(st.name)}
                <span className="lh-count">
                  {doneIn(st.lessons)} of {st.lessons.length}
                </span>
              </h2>
              <ol className="lh-path">
                {st.lessons.map((l) => (
                  <Row
                    key={l.id}
                    lesson={l}
                    info={infos.get(l.code)!}
                    cards={cards}
                    art={topArt || !next}
                    next={next?.lesson.code === l.code}
                  />
                ))}
              </ol>
            </section>
          ))}

          <Practice input={data.input} />
          <p className="lh-more">
            <Link to="/tutorial?restart=1">Play the tutorial again</Link>
            <Link to="/rules">Rules reference</Link>
            <Link to="/progress">Your progress</Link>
          </p>
        </>
      )}
    </main>
  );
}

const NO_CARDS: ReadonlyMap<string, Card> = new Map();

export function Row({
  lesson,
  info,
  cards = NO_CARDS,
  art = true,
  next = false,
}: {
  lesson: Lesson;
  info: LessonInfo;
  cards?: ReadonlyMap<string, Card>;
  /** False while the picture at the top is still on its way. */
  art?: boolean;
  next?: boolean;
}) {
  return (
    <li className="lh-row" data-status={info.status} data-next={next ? '' : undefined}>
      <Link className="lh-link" to={`/learn/${lesson.id}`}>
        <LessonArt code={lesson.code} cards={cards} load={art} />
        <span className="lh-title">{lesson.title}</span>
        <span className="sr-only">, </span>
        {/* Not started is the plain card: said to a screen reader, not printed 27 times. */}
        {info.status === 'not-started' ? (
          <span className="sr-only">not started</span>
        ) : (
          <StatusChip status={info.status} />
        )}
        <span className="sr-only">, {drillWords(info)}</span>
        {info.scenes && <Pips {...info.scenes} />}
      </Link>
    </li>
  );
}

/** The drills with their best result, and the decks whose own lines are playable. */
function Practice({ input }: { input: DeriveInput }) {
  const decks = [
    ...new Map(
      TRAINING_DECKS.filter((d) => lessonsFor(d.archetypeId).length > 0).map((d) => [
        d.archetypeId,
        d,
      ]),
    ).values(),
  ];
  const played = input.progress.scenes ?? {};
  return (
    <section aria-labelledby="lh-practice" className="lh-practice">
      <h2 id="lh-practice">Practice</h2>
      <ul>
        {DRILL_SLUGS.map((d) => {
          const { untimed, timed } = accuracySeries(input.progress, d);
          const n = untimed.length + timed.length;
          return (
            <li key={d}>
              <Link to={`/drills/${d}`}>{DRILL_NAMES[d]}</Link>
              <span className="subtle">
                {n === 0 ? 'Not played yet' : `Played ${n} ${n === 1 ? 'time' : 'times'}`}
              </span>
            </li>
          );
        })}
        {decks.map((d) => {
          const lines = lessonsFor(d.archetypeId);
          const n = lines.filter((l) => played[`line:${d.archetypeId}/${l.id}`]).length;
          return (
            <li key={d.id}>
              <Link to={`/train/${d.id.replace(/^training:/, '')}`}>{d.name}: its own lines</Link>
              <span className="subtle">
                {n} of {lines.length} done
              </span>
            </li>
          );
        })}
        <li>
          <Link to="/train">Train a deck</Link>
          <span className="subtle">Your decks against today’s meta</span>
        </li>
      </ul>
    </section>
  );
}
