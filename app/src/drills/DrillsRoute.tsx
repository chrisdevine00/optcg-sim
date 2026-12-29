/**
 * `/drills` and `/drills/<drill>` (M9 WP4, flows F19; on the stage since 2026-12-28): the drill's card and
 * its question, Play, and the four drills beside it. Options are the list's other face: how many, which
 * seat, whose hands, the timer and the deck. The last ones used are kept in this browser; an address may
 * say others. Playing opens `/drills/<drill>/run` with them in the address, so a session can be linked
 * and a reload gives the same items. Untimed is the default.
 */
import { useEffect, useState } from 'react';
import { trainingDeck } from '../decks/training.ts';
import { FACES } from '../learn/course.ts';
import { useFaces } from '../learn/faces.ts';
import { displayName } from '../meta/model.ts';
import { ARCHETYPES } from '../play/setup/decks.ts';
import { isDone, lessonInfo } from '../progress/derive.ts';
import { codeOf } from '../progress/exit.ts';
import { useProgressData } from '../progress/useProgressData.ts';
import { Link, replace, useSearch } from '../router.tsx';
import {
  Back,
  Mark,
  Name,
  Picture,
  Segments,
  Side,
  Spot,
  Stage,
  useStagePanel,
} from '../stage/Stage.tsx';
import { drillOfPath, queryOf } from './query.ts';
import { EXIT } from './session.ts';
import { factorOfPercent, limitWords, TIMER_CHOICES } from './timer.ts';
import {
  DEFAULT_COUNT,
  DRILL_LESSON,
  DRILL_NAMES,
  DRILL_SLUGS,
  SESSION_COUNTS,
  type DrillId,
  type DrillQuery,
  type SourceFilter,
} from './types.ts';

export interface DrillOptions {
  archetype: string;
  seat: '' | 'first' | 'second';
  source: SourceFilter;
  count: number;
  factor: number | null;
}

const KEY = 'optcg.drills.v1';
const LAST: DrillOptions = {
  archetype: '',
  seat: '',
  source: 'mine',
  count: DEFAULT_COUNT,
  factor: null,
};

/** The options used last, whatever is in the storage: a value it cannot use is the default. */
export function readOptions(raw: string | null): DrillOptions {
  let was: Partial<Record<keyof DrillOptions, unknown>>;
  try {
    was = (JSON.parse(raw ?? '{}') ?? {}) as typeof was;
  } catch {
    return LAST;
  }
  return {
    archetype: ARCHETYPES.some((a) => a.id === was.archetype) ? (was.archetype as string) : '',
    seat: was.seat === 'first' || was.seat === 'second' ? was.seat : '',
    source: was.source === 'bank' ? 'bank' : 'mine',
    count: (SESSION_COUNTS as readonly unknown[]).includes(was.count)
      ? (was.count as number)
      : DEFAULT_COUNT,
    factor: TIMER_CHOICES.some((c) => c.factor === was.factor) ? (was.factor as number) : null,
  };
}

const stored = (): DrillOptions => {
  try {
    return readOptions(window.localStorage.getItem(KEY));
  } catch {
    return LAST;
  }
};

/** What the address asks for, over what was used last. */
export const openingOptions = (q: DrillQuery, last: DrillOptions): DrillOptions => ({
  archetype: q.archetype ?? (q.deck || q.vs ? '' : last.archetype),
  seat: q.seat ?? last.seat,
  source: q.source ?? last.source,
  count: q.count ?? last.count,
  factor: q.timer === undefined ? last.factor : factorOfPercent(q.timer),
});

export function runPath(drill: DrillId, o: DrillOptions, q: DrillQuery): string {
  const p = new URLSearchParams();
  if (o.archetype) p.set('archetype', o.archetype);
  // A training deck's own hands, and a matchup's own items, come from the link that opened this page.
  if (q.deck) p.set('deck', q.deck);
  if (q.vs) p.set('vs', q.vs);
  if (o.seat) p.set('seat', o.seat);
  p.set('source', o.source);
  p.set('count', String(o.count));
  if (o.factor !== null) p.set('timer', String(Math.round(o.factor * 100)));
  return `/drills/${drill}/run?${p}`;
}

const things = (d: DrillId) => (d === 'mulligan' ? 'Hands' : 'Boards');

export default function DrillsRoute({ path }: { path: string }) {
  const data = useProgressData();
  const cards = useFaces();
  const search = useSearch();
  const q = queryOf(search);
  const [options, setOptions] = useState(() =>
    openingOptions(q, typeof window === 'undefined' ? LAST : stored()),
  );
  const [picked, setPicked] = useState<DrillId | null>(null);
  const { page, panel, close, opens } = useStagePanel<'options'>((popped) => {
    if (popped && picked) replace(`/drills/${picked}${search}`);
    else setPicked(null);
  });
  const named = path.split('/').filter(Boolean)[1];
  const asked = drillOfPath(path);
  const infoOf = (d: DrillId) => lessonInfo(codeOf(DRILL_LESSON[d]), data.input);
  // Until one is asked for: the first that is not passed.
  const drill =
    picked ?? asked ?? DRILL_SLUGS.find((d) => !isDone(infoOf(d).status)) ?? DRILL_SLUGS[0]!;
  useEffect(() => {
    document.title = `${named ? DRILL_NAMES[drill] : 'Drills'} · OPTCG Sim`;
  }, [named, drill]);

  if (named && !asked)
    return (
      <main className="page" id="main" aria-labelledby="page-title" data-path={path}>
        <h1 id="page-title" tabIndex={-1}>
          That drill does not exist
        </h1>
        <p>
          <Link to="/drills">Back to the drills</Link>
        </p>
      </main>
    );

  const face = FACES[codeOf(DRILL_LESSON[drill])]!;
  const exit = EXIT[drill];
  const set = (o: Partial<DrillOptions>) => setOptions({ ...options, ...o });
  const pick = (d: DrillId) => {
    setPicked(d);
    replace(`/drills/${d}${search}`);
  };
  const deck = drill === 'mulligan' && q.deck ? trainingDeck(q.deck) : undefined;
  const only = deck
    ? `Hands from ${deck.name}`
    : drill !== 'mulligan' && q.vs
      ? `Only against ${displayName(q.vs)}`
      : options.archetype
        ? `With ${displayName(ARCHETYPES.find((a) => a.id === options.archetype)?.leaderId ?? '')}`
        : null;

  return (
    <Stage
      ref={page}
      path={path}
      title={named ? DRILL_NAMES[drill] : 'Drills'}
      panel={panel ?? 'list'}
      busy={!data.ready}
    >
      <Side seat="mine" label="The drill" spot={<Spot pic={face.card} cards={cards} />}>
        <p className="fo-who">Drill</p>
        <Name>{DRILL_NAMES[drill]}</Name>
        <p className="fo-build">{face.ask}</p>
        <p className="fo-build">
          {exit.needed} of {exit.of} passes
          {only && <span data-testid="drill-only">. {only}</span>}
        </p>
        <div className="fo-actions">
          <Link
            className="btn primary fo-done"
            data-testid="play"
            to={runPath(drill, options, q)}
            onClick={() => {
              try {
                window.localStorage.setItem(KEY, JSON.stringify(options));
              } catch {
                /* storage is blocked: the next visit starts from the defaults */
              }
            }}
          >
            Play
          </Link>
          {!panel && (
            <button type="button" className="linklike" {...opens('options')}>
              Options
            </button>
          )}
        </div>
      </Side>
      {panel === 'options' ? (
        <section className="fo-panel options" aria-labelledby="fo-panel-h" data-testid="panel">
          <Back onClick={close}>All drills</Back>
          <h2 id="fo-panel-h" tabIndex={-1}>
            Options
          </h2>
          <div className="fo-options">
            <Choice label={things(drill)}>
              <Segments
                label={things(drill)}
                value={String(options.count)}
                onChange={(n) => set({ count: Number(n) })}
                items={SESSION_COUNTS.map((n) => ({ v: String(n), label: String(n) }))}
              />
            </Choice>
            <Choice label="You go">
              <Segments
                label="You go"
                value={options.seat}
                onChange={(seat) => set({ seat })}
                items={[
                  { v: '', label: 'Either' },
                  { v: 'first', label: 'First' },
                  { v: 'second', label: 'Second' },
                ]}
              />
            </Choice>
            <Choice label={`${things(drill)} from`}>
              <Segments
                label={`${things(drill)} from`}
                value={options.source}
                onChange={(source) => set({ source })}
                items={[
                  { v: 'mine', label: 'My games first' },
                  { v: 'bank', label: 'The bank' },
                ]}
              />
            </Choice>
            <label className="tr-pick">
              <span className="fo-small">Time allowed</span>
              <select
                className="input"
                value={options.factor === null ? '' : String(options.factor)}
                onChange={(e) =>
                  set({ factor: e.target.value === '' ? null : Number(e.target.value) })
                }
                aria-describedby="d-timer-note"
              >
                {TIMER_CHOICES.map((c) => (
                  <option key={c.label} value={c.factor === null ? '' : String(c.factor)}>
                    {c.label}
                  </option>
                ))}
              </select>
              <span className="fo-small" id="d-timer-note">
                {options.factor === null
                  ? 'Take all the time you need.'
                  : `${limitWords(drill, options.factor)}. Time never ends one.`}
              </span>
            </label>
            <label className="tr-pick">
              <span className="fo-small">Deck type</span>
              <select
                className="input"
                value={options.archetype}
                onChange={(e) => set({ archetype: e.target.value })}
              >
                <option value="">Any</option>
                {ARCHETYPES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {displayName(a.leaderId)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>
      ) : (
        <section className="fo-panel" aria-labelledby="fo-list-h" data-testid="panel">
          <Link className="fo-back" to="/learn">
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M7.5 2.5L4 6l3.5 3.5" />
            </svg>
            Learn
          </Link>
          <div className="fo-panel-head">
            <h2 id="fo-list-h">Drills</h2>
          </div>
          <div className="fo-list" role="radiogroup" aria-labelledby="fo-list-h">
            <div className="fo-rows">
              {DRILL_SLUGS.map((d) => {
                const info = infoOf(d);
                const f = FACES[codeOf(DRILL_LESSON[d])]!;
                return (
                  <label key={d} className="fo-row" data-drill={d}>
                    <input
                      type="radio"
                      className="sr-only"
                      name="drill"
                      value={d}
                      checked={d === drill}
                      onChange={() => pick(d)}
                    />
                    <span className="fo-thumb" aria-hidden="true">
                      <Picture pic={f.card} cards={cards} />
                    </span>
                    <span className="fo-row-text">
                      <span className="fo-row-words">
                        <b>{DRILL_NAMES[d]}</b> <span>{f.ask}</span>
                      </span>{' '}
                      <span className="fo-row-rec">
                        {!data.ready ? (
                          ''
                        ) : !info.best ? (
                          'Not played yet'
                        ) : isDone(info.status) ? (
                          <Mark ok>
                            Best: {info.best.correct} of {info.best.n}
                          </Mark>
                        ) : (
                          `Best: ${info.best.correct} of ${info.best.n}`
                        )}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </Stage>
  );
}

const Choice = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="tr-pick">
    <span className="fo-small" aria-hidden="true">
      {label}
    </span>
    {children}
  </div>
);
