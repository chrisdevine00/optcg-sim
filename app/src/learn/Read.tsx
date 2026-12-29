/**
 * What there is to read of a lesson, in the stage's list (LearnRoute.tsx): its scenes, each to play
 * again, "Show me" where a rules demo names the lesson (L01 to L07, L25 to L27), then its text, the
 * worked examples as real `Explanation`s, how it is passed, and the rules and sources it cites. A lesson
 * that is only words ends in "Got it". Fetched when it is opened: the stage itself stays small.
 */
import { useState } from 'react';
import { ExplanationView } from '../play/coach/ExplanationView.tsx';
import { DRILL_NAMES } from '../drills/types.ts';
import { resolveTag } from '../meta/guides.ts';
import { lessonInfo, type LessonInfo } from '../progress/derive.ts';
import { ruleWords } from '../progress/exit.ts';
import { appProgress } from '../progress/store.ts';
import { DEMOS } from '../rules/demos/index.ts';
import { linkTerms, resolveRule, type GlossaryTerm, type RulesData } from '../rules/index.ts';
import { useRules } from '../rules/RuleEntry.tsx';
import { RuleLink } from '../rules/RuleLink.tsx';
import { Link } from '../router.tsx';
import { examplesFor } from './examples.ts';
import { SCENE_IDS, sceneKey } from '../lessons/ids.ts';
import { Mark } from '../stage/Stage.tsx';
import type { Lesson } from './lessons.ts';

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
  return '';
}

function Scenes({ lesson, played }: { lesson: Lesson; played: Record<string, string> }) {
  const scenes = SCENE_IDS[lesson.code];
  if (!scenes) return null;
  return (
    <section aria-labelledby="lesson-scenes">
      <h3 id="lesson-scenes">On the mat</h3>
      <ul className="tr-lines" data-testid="lesson-scenes">
        {scenes.map((s) => {
          const done = played[sceneKey(lesson.code, s.id)] !== undefined;
          return (
            <li key={s.id} data-scene={s.id} data-done={done ? '' : undefined}>
              <b>{s.title}</b>
              {done && <Mark ok>Done</Mark>}
              <Link to={`/learn/${lesson.id}/play?scene=${s.id}`}>
                {done ? 'Play again' : 'Play'}
                <span className="sr-only">: {s.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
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
    <details className="fo-more">
      <summary>Rules and sources</summary>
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
          <h4>Sources</h4>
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
    </details>
  );
}

export default function Read({
  lesson,
  info,
  played,
  onRead,
}: {
  lesson: Lesson;
  info: LessonInfo;
  /** The scenes played, by their key. */
  played: Record<string, string>;
  /** Its mark was changed: it was read, or no longer is. */
  onRead: (read: boolean) => void;
}) {
  const { data: rules } = useRules();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const examples = examplesFor(lesson.code);
  const demos = demosForLesson(lesson);
  const { rule } = info;
  const read = info.status === 'read';
  const mark = async (on: boolean) => {
    setBusy(true);
    setFailed(false);
    try {
      const store = appProgress();
      if (on) await store.markRead(lesson.code);
      else await store.unmarkRead(lesson.code);
      onRead(on);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Scenes lesson={lesson} played={played} />
      {demos.length > 0 && (
        <section aria-labelledby="lesson-show">
          <h3 id="lesson-show">Show me</h3>
          <ul className="tr-lines">
            {demos.map((d) => (
              <li key={d.id}>
                <b>{d.title}</b>
                <Link to={`/rules/${d.id}/show`}>
                  Play<span className="sr-only">: {d.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="lesson-idea">
        <h3 id="lesson-idea">The idea</h3>
        <Idea text={untagged(lesson.concept)} glossary={rules?.glossary ?? []} />
        {rule.kind !== 'none' && <p className="fo-small">{passWords(info)}</p>}
        {rule.kind === 'drill' && (
          <p>
            <Link to={`/drills/${rule.drill}`}>Drill: {DRILL_NAMES[rule.drill]}</Link>
          </p>
        )}
      </section>
      {examples.length > 0 && (
        <section aria-labelledby="lesson-example">
          <h3 id="lesson-example">
            {examples.length === 1 ? 'Worked example' : 'Worked examples'}
          </h3>
          {examples.map((ex) => (
            <div className="tr-example" key={ex.id}>
              <h4>{ex.title}</h4>
              <p className="fo-small">{ex.position}</p>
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
      {rule.kind === 'none' && (
        <p className="tr-got">
          {read ? (
            <>
              <Mark ok>Read</Mark>
              <button
                type="button"
                className="linklike"
                disabled={busy}
                onClick={() => void mark(false)}
              >
                Undo
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn primary"
              disabled={busy}
              onClick={() => void mark(true)}
            >
              Got it
            </button>
          )}
        </p>
      )}
      <p role="alert">{failed ? 'That could not be saved. Nothing was changed.' : ''}</p>
    </>
  );
}
