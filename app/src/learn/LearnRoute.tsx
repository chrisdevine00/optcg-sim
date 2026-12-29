/**
 * Learn is one stage (design 2026-12-28): a lesson's card, the question it answers, and Play between
 * them. `/learn` has the lesson to go on with, `/learn/<lesson>` that one, and `/learn/<lesson>/done`
 * what was just finished against what comes next. The course and a lesson's text are lists beside the
 * card, as the decks are at home. Everything is untimed; nothing here gates anything.
 */
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import { fxOn } from '../art/effects.ts';
import { DRILL_NAMES } from '../drills/types.ts';
import { isDone, lessonInfo, type DeriveInput, type LessonInfo } from '../progress/derive.ts';
import { isDrillRule } from '../progress/exit.ts';
import { nextUnfinished, recommend, startedLesson } from '../progress/recommend.ts';
import { useProgressData } from '../progress/useProgressData.ts';
import { Link, navigate, replace } from '../router.tsx';
import { OfflineLine } from '../shell/OfflineLine.tsx';
import { Count, Finish, Plate, Stamp } from '../stage/Finish.tsx';
import {
  Back,
  Fan,
  Mark,
  Menu,
  Name,
  Picture,
  Pips,
  Side,
  Spot,
  Stage,
  useStagePanel,
  type Cards,
} from '../stage/Stage.tsx';
import { loadProgress, STEP_COUNT } from '../tutorial/progress.ts';
import { drillWords, FACES, nextAct, type Act, type Pic } from './course.ts';
import { useFaces } from './faces.ts';
import { LESSONS, lessonOfPath, stagesOf, stageTitle, type Lesson } from './lessons.ts';

const Read = lazy(() => import('./Read.tsx'));

const numberOf = (l: Lesson) => LESSONS.indexOf(l) + 1;
const byCode = (code: string | null) => LESSONS.find((l) => l.code === code);

/** What Learn opens with: a tutorial or a lesson left open, then what your games say, then the course. */
export function nextUp(
  input: DeriveInput,
  rec: ReturnType<typeof recommend>,
  tutorialStep: number | null,
): { lesson: Lesson; fromGames: boolean } | null {
  if (tutorialStep !== null) return { lesson: LESSONS[0]!, fromGames: false };
  const started = startedLesson(input);
  const said = started || rec.kind !== 'flags' ? undefined : byCode(rec.lesson);
  const lesson = started ?? said ?? nextUnfinished(input)[0];
  return lesson ? { lesson, fromGames: !!said } : null;
}

/** What comes after a lesson: its own drill, the next one not done, or nothing. */
export function after(
  lesson: Lesson,
  info: LessonInfo,
  open: readonly Lesson[],
): { drill: true } | { lesson: Lesson } | null {
  if (isDrillRule(info.rule) && !isDone(info.status)) return { drill: true };
  const rest = open.filter((l) => l !== lesson);
  const next = rest.find((l) => numberOf(l) > numberOf(lesson)) ?? rest[0];
  return next ? { lesson: next } : null;
}

/** The plate's slam is seen, however fast the mat is here. */
const GO_MS = 600;
const boards = {
  tutorial: () => import('../tutorial/TutorialRoute.tsx'),
  scenes: () => import('../lessons/SceneRoute.tsx'),
};

/** On the way to the mat: "Go", for as long as the mat takes to be fetched. */
function useGo() {
  const [go, setGo] = useState(false);
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);
  const start = (to: string) => (e: MouseEvent) => {
    const mat = to.startsWith('/tutorial')
      ? boards.tutorial
      : /^\/learn\/[^/]+\/play/.test(to)
        ? boards.scenes
        : null;
    if (!mat || !fxOn() || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    setGo(true);
    // (One that cannot be fetched says so where it opens.)
    void Promise.all([
      mat().catch(() => undefined),
      new Promise((done) => setTimeout(done, GO_MS)),
    ]).then(() => here.current && navigate(to));
  };
  return { go, start };
}

type List = 'lessons' | 'read';

export default function LearnRoute({ path }: { path: string }) {
  const data = useProgressData();
  const cards = useFaces();
  const [today] = useState(() => Date.now());
  const [tutorial] = useState(() =>
    typeof window === 'undefined' ? null : (loadProgress()?.step ?? null),
  );
  const rec = useMemo(
    () => recommend({ ...data.input, lethal: data.lethal }, today),
    [data.input, data.lethal, today],
  );
  const next = useMemo(
    () => (data.ready ? nextUp(data.input, rec, tutorial) : null),
    [data.ready, data.input, rec, tutorial],
  );
  const infos = useMemo(
    () => new Map(LESSONS.map((l) => [l.code, lessonInfo(l.code, data.input)])),
    [data.input],
  );
  const { go, start } = useGo();

  const [, named, done] = path.split('/').filter(Boolean);
  const asked = named ? lessonOfPath(path) : undefined;
  /** Chosen in the list: it stays when the list's entry of the history goes, with its address. */
  const [picked, setPicked] = useState<Lesson | null>(null);
  const { page, panel, open, close, opens } = useStagePanel<List>((popped) => {
    if (popped && picked) replace(`/learn/${picked.id}`);
    else setPicked(null);
  });
  const lesson = picked ?? asked ?? (named ? undefined : next?.lesson);
  const heading = lesson
    ? `Lesson ${numberOf(lesson)}, ${lesson.title}. ${FACES[lesson.code]!.ask}`
    : 'Learn';
  useEffect(() => {
    document.title = `${named && lesson ? lesson.title : 'Learn'} · OPTCG Sim`;
  }, [named, lesson]);

  if (named && !asked)
    return (
      <main className="page" id="main" aria-labelledby="page-title" data-path={path}>
        <h1 id="page-title" tabIndex={-1}>
          Lesson not found
        </h1>
        <p>
          There is no lesson “{decodeURIComponent(named)}”. <Link to="/learn">Back to Learn</Link>
        </p>
      </main>
    );

  const total = LESSONS.length;
  const doneIn = (ls: readonly Lesson[]) =>
    ls.filter((l) => isDone(infos.get(l.code)!.status)).length;
  // The end of a lesson is there once there is one: it is done, or played and its drill is left.
  const state = asked && infos.get(asked.code)!;
  const ended =
    data.ready &&
    done === 'done' &&
    !!state &&
    (isDone(state.status) ||
      (!!state.scenes && state.scenes.done === state.scenes.of) ||
      (window.history.state as { fresh?: boolean } | null)?.fresh === true);
  if (ended || (data.ready && !lesson))
    return (
      <Finished
        key={path}
        path={path}
        lesson={asked ?? null}
        input={data.input}
        cards={cards}
        go={go}
        start={start}
        onRead={(l) => {
          navigate(`/learn/${l.id}`);
          open('read');
        }}
      />
    );

  const info = lesson && infos.get(lesson.code)!;
  const act: Act | undefined = lesson && nextAct(lesson, info!);
  const first = lesson?.code === 'L01' || lesson?.code === 'L02';
  const who = !lesson
    ? ''
    : first && tutorial !== null
      ? `Tutorial, step ${tutorial + 1} of ${STEP_COUNT}`
      : `Lesson ${numberOf(lesson)}`;
  const face = lesson && FACES[lesson.code]!;
  const reading = act?.plate === 'Read';
  const pick = (l: Lesson) => {
    setPicked(l);
    replace(`/learn/${l.id}`);
  };

  return (
    <Stage ref={page} path={path} title={heading} panel={panel} go={go} busy={!data.ready}>
      <Side
        seat="mine"
        label="The lesson"
        spot={<Spot pic={face?.card} cards={cards} onShown={noop} />}
      >
        <p className="fo-who">{who || ' '}</p>
        <Name>{lesson?.title ?? ''}</Name>
        {panel && <p className="fo-build">{face?.ask}</p>}
        <p className="tr-state">{data.ready && info && <State info={info} />}</p>
        <div className="fo-actions">
          {!panel ? (
            <button type="button" className="btn" disabled={!lesson} {...opens('lessons')}>
              All lessons
            </button>
          ) : reading && panel === 'read' ? null : reading ? (
            <button type="button" className="btn primary fo-done" onClick={() => open('read')}>
              Read
            </button>
          ) : (
            act && (
              <Link
                className="btn primary fo-done"
                to={act.to}
                onClick={start(act.to)}
                aria-label={`${act.label}: ${lesson?.title}`}
              >
                {go ? 'Go' : act.plate}
              </Link>
            )
          )}
        </div>
      </Side>

      {panel === 'lessons' && lesson && (
        <Lessons
          lesson={lesson}
          infos={infos}
          cards={cards}
          onPick={pick}
          onBack={close}
          doneIn={doneIn}
        />
      )}
      {panel === 'read' && lesson && info && (
        <section className="fo-panel options tr-read" aria-labelledby="fo-panel-h">
          <Back onClick={close}>Learn</Back>
          <h2 id="fo-panel-h" className="sr-only" tabIndex={-1}>
            Read about it
          </h2>
          <div className="fo-options">
            <Suspense fallback={<p role="status">Loading…</p>}>
              {data.ready && (
                <Read
                  key={lesson.id}
                  lesson={lesson}
                  info={info}
                  played={data.input.progress.scenes ?? {}}
                  onRead={(read) => {
                    data.reload();
                    if (read) replace(`/learn/${lesson.id}/done`, { fresh: true });
                  }}
                />
              )}
            </Suspense>
          </div>
        </section>
      )}

      {!panel && (
        <Side
          seat="theirs"
          label="The question"
          spot={<Spot pic={face?.right} cards={cards} onShown={noop} />}
        >
          <Name ask>{face?.ask ?? ''}</Name>
          {!named && next?.fromGames && <p className="fo-build">From your last games</p>}
          <div className="fo-actions">
            <button type="button" className="btn" disabled={!lesson} {...opens('read')}>
              Read about it
            </button>
          </div>
        </Side>
      )}
      {!panel &&
        (!lesson || !data.ready ? (
          <div className="fo-play">
            <button type="button" className="fo-plate" disabled data-wait aria-label="Loading">
              Play
            </button>
          </div>
        ) : reading ? (
          <div className="fo-play">
            <button
              type="button"
              className="fo-plate"
              data-testid="play"
              aria-label={`${act!.label}: ${lesson.title}`}
              onClick={() => open('read')}
            >
              Read
            </button>
          </div>
        ) : (
          <Plate
            plate={act!.plate}
            label={`${act!.label}: ${lesson.title}`}
            to={act!.to}
            onClick={start(act!.to)}
            go={go}
          />
        ))}
      {!panel && (
        <div className="fo-foot">
          <div className="fo-foot-line">
            <OfflineLine />
            <button
              type="button"
              className="fo-ways-btn fo-tab tr-left"
              data-testid="learn-total"
              disabled={!lesson}
              onClick={() => open('lessons')}
            >
              {data.ready ? `${doneIn(LESSONS)} of ${total} done` : ' '}
            </button>
          </div>
          <Menu label="Other ways to train">
            <li>
              <Link to={tutorial === null ? '/tutorial?restart=1' : '/tutorial'}>
                Play the tutorial
              </Link>
            </li>
            <li>
              <Link to="/drills">Drills</Link>
            </li>
            <li>
              <Link to="/rules">Rules</Link>
            </li>
            <li>
              <Link to="/progress">Your progress</Link>
            </li>
          </Menu>
        </div>
      )}
      <p className="sr-only" role="status">
        {go ? 'Starting the lesson' : data.ready ? '' : 'Loading your progress…'}
      </p>
    </Stage>
  );
}

const noop = () => undefined;

/** How far along a lesson is: its marks, or the word for done. */
function State({ info }: { info: LessonInfo }) {
  if (isDone(info.status))
    return (
      <Mark ok>
        {info.status === 'read' ? 'Read' : info.status === 'passed-timed' ? 'Done, timed' : 'Done'}
      </Mark>
    );
  return (
    <>
      <span className="sr-only">
        {info.status === 'in-progress' ? 'in progress, ' : ''}
        {drillWords(info)}
      </span>
      {info.scenes ? <Pips {...info.scenes} /> : null}
    </>
  );
}

/** Every lesson, by its stage of the course. The one chosen is on the stage beside it. */
export function Lessons({
  lesson,
  infos,
  cards,
  onPick,
  onBack,
  doneIn,
}: {
  lesson: Lesson;
  infos: ReadonlyMap<string, LessonInfo>;
  cards: Cards;
  onPick: (l: Lesson) => void;
  onBack: () => void;
  doneIn: (ls: readonly Lesson[]) => number;
}) {
  const list = useRef<HTMLDivElement>(null);
  // The list opens at the lesson that is on the stage.
  useLayoutEffect(() => {
    const box = list.current!;
    const row = box.querySelector<HTMLElement>('input:checked')?.closest<HTMLElement>('.fo-row');
    if (row && row.offsetTop + row.offsetHeight > box.clientHeight)
      box.scrollTop = row.offsetTop - (box.clientHeight - row.offsetHeight) / 2;
  }, []);
  return (
    <section className="fo-panel" aria-labelledby="fo-panel-h" data-testid="panel">
      <Back onClick={onBack}>Learn</Back>
      <div className="fo-panel-head">
        <h2 id="fo-panel-h" tabIndex={-1}>
          All lessons
        </h2>
      </div>
      <div className="fo-list" ref={list} role="radiogroup" aria-labelledby="fo-panel-h">
        {stagesOf().map((st) => (
          <div key={st.name} className="fo-group" role="group" aria-label={stageTitle(st.name)}>
            <p className="fo-small tr-group">
              <b>{stageTitle(st.name)}</b>
              <span>
                {doneIn(st.lessons)} of {st.lessons.length}
              </span>
            </p>
            <div className="fo-rows">
              {st.lessons.map((l) => (
                <label key={l.id} className="fo-row" data-lesson={l.code}>
                  <input
                    type="radio"
                    className="sr-only"
                    name="lesson"
                    value={l.code}
                    checked={l === lesson}
                    onChange={() => onPick(l)}
                  />
                  <span className="fo-thumb" aria-hidden="true">
                    <Picture pic={FACES[l.code]!.card} cards={cards} />
                  </span>
                  <span className="fo-row-text">
                    <span className="fo-row-words">
                      <b>{l.title}</b>
                    </span>{' '}
                    <span className="fo-row-rec">
                      <State info={infos.get(l.code)!} />
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** The lesson just finished, and the next. After the last one of a stage, that stage's cards. */
function Finished({
  path,
  lesson,
  input,
  cards,
  go,
  start,
  onRead,
}: {
  path: string;
  /** None: `/learn`, with nothing left to do. */
  lesson: Lesson | null;
  input: DeriveInput;
  cards: Cards;
  go: boolean;
  start: (to: string) => (e: MouseEvent) => void;
  onRead: (l: Lesson) => void;
}) {
  const [fresh] = useState(
    () => (window.history.state as { fresh?: boolean } | null)?.fresh === true,
  );
  const info = lesson && lessonInfo(lesson.code, input);
  // (Just read: its mark may still be on its way back from the store.)
  const open = nextUnfinished(input).filter(
    (l) => !(fresh && l === lesson && !isDrillRule(info!.rule)),
  );
  const n = LESSONS.length - open.length;
  const finished = !!lesson && !open.includes(lesson);
  const stage = lesson && stagesOf().find((s) => s.lessons.includes(lesson))!;
  const stageDone = fresh && !!stage && stage.lessons.every((l) => !open.includes(l));
  const course = open.length === 0;
  const to = lesson ? after(lesson, info!, open) : null;

  const fan = (ls: readonly Lesson[]) => (
    <Fan pics={ls.map((l) => FACES[l.code]!.card)} cards={cards} />
  );
  const said = course
    ? { name: 'Course done', line: `All ${LESSONS.length} lessons` }
    : stageDone
      ? { name: stageTitle(stage.name), line: 'Stage done' }
      : { name: lesson!.title, line: FACES[lesson!.code]!.take };
  const spot = course ? (
    fan(LESSONS)
  ) : stageDone ? (
    fan(stage.lessons)
  ) : (
    <Spot pic={FACES[lesson!.code]!.card} cards={cards} onShown={noop}>
      {finished && <Stamp />}
    </Spot>
  );

  let next: { pic: Pic; who: string; name: string };
  let way: { plate: string; label: string; to: string; onClick?: (e: MouseEvent) => void };
  if (!to) {
    next = { pic: 'ST21-001', who: 'Next up', name: 'A real game' };
    way = { plate: 'Play', label: 'Play a game', to: '/' };
  } else if ('drill' in to) {
    const { rule } = info!;
    const drill = isDrillRule(rule) ? rule.drill : 'lethal';
    next = { pic: FACES[lesson!.code]!.right, who: 'Now the drill', name: DRILL_NAMES[drill] };
    way = {
      plate: 'Next',
      label: `Next: the drill, ${DRILL_NAMES[drill]}`,
      to: `/drills/${drill}`,
    };
  } else {
    const l = to.lesson;
    const act = nextAct(l, lessonInfo(l.code, input));
    next = { pic: FACES[l.code]!.card, who: 'Next up', name: l.title };
    way = {
      plate: 'Next',
      label: `Next: ${l.title}`,
      to: act.to,
      onClick:
        act.plate === 'Read'
          ? (e) => {
              e.preventDefault();
              onRead(l);
            }
          : start(act.to),
    };
  }
  return (
    <Finish
      path={path}
      title={`${said.name}: ${finished || course ? 'done' : 'scenes done'}`}
      cards={cards}
      spot={spot}
      name={said.name}
      line={said.line}
      next={next}
      way={way}
      go={go}
      left={
        <p className="fo-tab" data-testid="learn-total">
          <Count n={n} of={LESSONS.length} fresh={fresh && finished} />
        </p>
      }
      right={
        course && !lesson ? (
          <p className="fo-tab tr-right">
            <Link to="/progress">Your progress</Link>
          </p>
        ) : (
          <p className="fo-tab tr-right">
            <Link to="/learn">Back to Learn</Link>
          </p>
        )
      }
    />
  );
}
