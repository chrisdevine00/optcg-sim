/**
 * `/learn/:lessonId` (M8 WP6, grown in M9 WP6; learning-ui §8.2): one page per lesson, opened from the
 * hub, from an explanation's "Lesson:" link or from the Progress "Work on" card. Playing comes first: the
 * lesson's card, one line, the next thing to do, and its scenes. What there is to read is folded under
 * them (open on a lesson that has only words): the idea, the worked example(s) as real `Explanation`s at
 * Learner verbosity, "Show me" where a rules demo names the lesson (L01 to L07, L25 to L27), how it is
 * passed, and the rules and sources it cites. Everything is untimed.
 */
import { useEffect, useState } from 'react';
import { ExplanationView } from '../play/coach/ExplanationView.tsx';
import { DRILL_NAMES } from '../drills/types.ts';
import { resolveTag } from '../meta/guides.ts';
import { lessonInfo, type LessonInfo } from '../progress/derive.ts';
import { ruleWords } from '../progress/exit.ts';
import { appProgress } from '../progress/store.ts';
import { useProgressData } from '../progress/useProgressData.ts';
import { DEMOS } from '../rules/demos/index.ts';
import { linkTerms, resolveRule, type GlossaryTerm, type RulesData } from '../rules/index.ts';
import { useRules } from '../rules/RuleEntry.tsx';
import { RuleLink } from '../rules/RuleLink.tsx';
import { Link } from '../router.tsx';
import { examplesFor } from './examples.ts';
import { SCENE_IDS, sceneKey } from '../lessons/ids.ts';
import { FACES, nextAct } from './course.ts';
import { stageTitle } from './LearnRoute.tsx';
import { LessonArt, useFaces } from './LessonArt.tsx';
import { LESSONS, lessonById, type Lesson } from './lessons.ts';
import { StatusChip } from './StatusChip.tsx';
import './learn.css';

/** The rule numbers a lesson's `Rules:` line cites. */
export interface RuleRefs {
  /** `7-1-4-1`: Comprehensive Rules numbers. */
  cr: string[];
  /** `RL-18` */
  rulings: string[];
  /** Digest items, as `item/34`. */
  items: string[];
}

export function ruleRefs(rules: string): RuleRefs {
  const cr = [...new Set([...rules.matchAll(/\b(\d+(?:-\d+)+)\b/g)].map((m) => m[1]!))];
  const rulings = [...new Set([...rules.matchAll(/\bRL-\d{2}\b/g)].map((m) => m[0]))];
  const items: string[] = [];
  for (const m of rules.matchAll(/\bitems?\s+(\d+)(?:\s*[–-]\s*(\d+))?/g)) {
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    for (let n = a; n <= Math.min(b, a + 4); n++)
      if (!items.includes(`item/${n}`)) items.push(`item/${n}`);
  }
  return { cr, rulings, items };
}

/** The lesson a path names: by id (`L10-counter-or-take`) or by code (`L10`). */
export const lessonOfPath = (path: string): Lesson | undefined => {
  const id = decodeURIComponent(path.slice('/learn/'.length));
  return lessonById(id) ?? LESSONS.find((l) => l.code === id);
};

/** Demos whose `lesson` names this one, by code or by id. */
export const demosForLesson = (l: Lesson) =>
  DEMOS.filter((d) => d.lesson === l.code || d.lesson === l.id);

/** The idea, with the first mention of a few glossary terms linked to the reference. */
function Idea({ text, glossary }: { text: string; glossary: readonly GlossaryTerm[] }) {
  return (
    <p>
      {linkTerms(text, glossary, 6).map((p, i) =>
        typeof p === 'string' ? (
          p
        ) : (
          <Link key={i} to={`/rules?q=${encodeURIComponent(p.term)}`} className="term">
            {p.text}
          </Link>
        ),
      )}
    </p>
  );
}

/** The lesson's text without its source tags: they are listed at the end of the page. */
const untagged = (t: string) =>
  t
    .replace(/\s*\[[A-Z][A-Z0-9]*-[A-Z0-9-]+\]|\s*\[(?:BOUNTY|HAKI)\]/g, '')
    .replace(/\s*\((?:CR|rules-digest|RL-|OP\d\d rulings)[^)]*\)/g, '')
    .replace(/\s*\(inference[^)]*\)/g, '');

/** How the lesson is passed, in a sentence. */
function passWords(info: LessonInfo): string {
  const r = info.rule;
  if (r.kind === 'drill')
    return `Pass it with ${ruleWords(r)} in the drill, untimed. ${
      info.best ? `Your best: ${info.best.correct} of ${info.best.n}.` : ''
    }`;
  if (r.kind === 'tutorial')
    return info.scenes
      ? 'Finish the tutorial or play every scene to pass it.'
      : 'Finish the tutorial to pass it.';
  if (r.kind === 'games')
    return `Finish ${r.finish} games against Rookie and win ${r.wins} to pass it. ${info.detail}.`;
  if (r.kind === 'scenes') return 'Play every scene to pass it.';
  return 'There is nothing to play here yet, so it is marked read, not passed.';
}

function Scenes({ lesson, played }: { lesson: Lesson; played: Record<string, string> }) {
  const scenes = SCENE_IDS[lesson.code];
  if (!scenes) return null;
  return (
    <section aria-labelledby="lesson-scenes">
      <h2 id="lesson-scenes">On the mat</h2>
      <ol className="ln-scenes">
        {scenes.map((s) => {
          const done = played[sceneKey(lesson.code, s.id)] !== undefined;
          return (
            <li key={s.id} data-scene={s.id} data-done={done ? '' : undefined}>
              <Link to={`/learn/${lesson.id}/play?scene=${s.id}`}>{s.title}</Link>
              <span className="subtle">{done ? 'Played' : 'Not played yet'}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function RulesAndSources({ lesson, rules }: { lesson: Lesson; rules: RulesData | null }) {
  const refs = ruleRefs(lesson.rules);
  const tags = [
    ...new Set([...lesson.concept.matchAll(/\[([A-Z][A-Z0-9-]+)\]/g)].map((m) => m[1]!)),
  ];
  // A reference is a link only when the reference has that entry; otherwise it is plain text.
  const known = (id: string) => rules !== null && resolveRule(rules, id) !== null;
  const cr = refs.cr.filter((c) => known(`cr/${c}`));
  const rulings = refs.rulings.filter((c) => known(c));
  const items = refs.items.filter((c) => known(c));
  const sources = tags.map((t) => resolveTag(t));
  if (!lesson.rules && sources.length === 0) return null;
  return (
    <section aria-labelledby="lesson-rules">
      <h2 id="lesson-rules">Rules and sources</h2>
      {lesson.rules && <p>Cited: {lesson.rules}</p>}
      {(cr.length > 0 || rulings.length > 0 || items.length > 0) && (
        <ul className="lesson-refs" aria-label="Open in the rules reference">
          {cr.map((c) => (
            <li key={c}>
              <RuleLink cr={c}>Rule: CR {c}</RuleLink>
            </li>
          ))}
          {rulings.map((id) => (
            <li key={id}>
              <Link to={`/rules/${id}`}>Ruling {id}</Link>
            </li>
          ))}
          {items.map((id) => (
            <li key={id}>
              <Link to={`/rules/${id}`}>Digest item {id.slice(5)}</Link>
            </li>
          ))}
        </ul>
      )}
      {sources.length > 0 && (
        <>
          <h3 className="lesson-h3">Sources</h3>
          <ul className="lesson-refs">
            {sources.map((s) => (
              <li key={s.tag}>
                [{s.tag}]{' '}
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default function LessonRoute({ path }: { path: string }) {
  const lesson = lessonOfPath(path);
  const id = decodeURIComponent(path.slice('/learn/'.length));
  const data = useProgressData();
  const { data: rules } = useRules();
  const cards = useFaces();
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    document.title = lesson ? `${lesson.title} · OPTCG Sim` : 'Lesson · OPTCG Sim';
    document.getElementById('page-title')?.focus();
  }, [lesson]);

  if (!lesson)
    return (
      <main className="page" id="main" aria-labelledby="page-title" data-path={path}>
        <h1 id="page-title" tabIndex={-1}>
          Lesson not found
        </h1>
        <p>
          There is no lesson “{id}”. <Link to="/learn">Back to Learn</Link>
        </p>
      </main>
    );

  const info = lessonInfo(lesson.code, data.input);
  const examples = examplesFor(lesson.code);
  const demos = demosForLesson(lesson);
  const { rule } = info;
  const reading = rule.kind === 'none';
  const read = info.status === 'read';
  const act = nextAct(lesson, info);
  const mark = async (read: boolean) => {
    setBusy(true);
    try {
      const store = appProgress();
      if (read) await store.markRead(lesson.code);
      else await store.unmarkRead(lesson.code);
      data.reload();
      setSaid(
        read ? `${lesson.title}: marked as read.` : `${lesson.title}: no longer marked read.`,
      );
    } catch {
      setSaid('That could not be saved. Nothing was changed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page lesson" id="main" aria-labelledby="page-title" data-path={path}>
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/learn">Learn</Link> <span aria-hidden="true">›</span>{' '}
        <span>{stageTitle(lesson.stage)}</span>
      </nav>
      <header className="ln-head">
        <LessonArt code={lesson.code} cards={cards} />
        <div>
          <h1 id="page-title" tabIndex={-1}>
            {lesson.title}
          </h1>
          <p className="lede">{FACES[lesson.code]?.line}</p>
          <p>
            {data.ready ? (
              <StatusChip status={info.status} />
            ) : (
              <span className="subtle">Checking your progress…</span>
            )}{' '}
            <span className="subtle">{passWords(info)}</span>
          </p>
          <p className="ln-acts">
            {reading ? (
              <button
                type="button"
                className={read ? 'btn' : 'btn primary'}
                disabled={busy || !data.ready}
                onClick={() => void mark(!read)}
              >
                {read ? 'Marked as read: undo' : 'Mark as read'}
              </button>
            ) : (
              <Link className="btn primary" to={act.to}>
                {act.label}
              </Link>
            )}
            {rule.kind === 'drill' && !act.to.startsWith('/drills') && (
              <Link className="btn" to={`/drills/${rule.drill}`}>
                Drill: {DRILL_NAMES[rule.drill]}
              </Link>
            )}
          </p>
        </div>
      </header>
      <p className="sr-only" role="status">
        {said}
      </p>

      <Scenes lesson={lesson} played={data.input.progress.scenes ?? {}} />

      {demos.length > 0 && (
        <section aria-labelledby="lesson-show">
          <h2 id="lesson-show">Show me</h2>
          <ul className="lesson-refs">
            {demos.map((d) => (
              <li key={d.id}>
                <Link to={`/rules/${d.id}/show`}>{d.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <details className="ln-read" open={reading}>
        <summary>Read about it</summary>
        <section aria-labelledby="lesson-idea">
          <h2 id="lesson-idea">The idea</h2>
          <Idea text={untagged(lesson.concept)} glossary={rules?.glossary ?? []} />
        </section>
        {examples.length > 0 && (
          <section aria-labelledby="lesson-example">
            <h2 id="lesson-example">
              {examples.length === 1 ? 'Worked example' : 'Worked examples'}
            </h2>
            {examples.map((ex) => (
              <div className="lesson-example" key={ex.id}>
                <h3 className="lesson-h3">{ex.title}</h3>
                <p className="subtle">{ex.position}</p>
                <ExplanationView
                  ex={ex.explanation}
                  context={ex.explanation.conceptId === 'mulligan' ? 'guide' : 'review'}
                  verbosity="learner"
                  idPrefix={`lesson-${ex.id}`}
                  evidenceLabel={`Why it works: ${ex.title}`}
                  headingLevel={4}
                />
              </div>
            ))}
          </section>
        )}
        <RulesAndSources lesson={lesson} rules={rules} />
      </details>
    </main>
  );
}
