/**
 * Settings, minimal (flows F20, M7 WP5): the coach, the tutorial's timing log and the welcome
 * question. Every change applies at once and is spoken politely. Native controls only, so the page
 * is keyboard-complete; nothing here is sent anywhere.
 */
import { More } from '../shell/More.tsx';
import { useState } from 'react';
import {
  DEFAULT_PROFILE,
  loadProfile,
  saveProfile,
  type AlwaysOn,
  type CoachProfile,
} from '../play/coach/profile.ts';
import type { Verbosity } from '../play/coach/ExplanationView.tsx';
import { KIND_WORDS } from '../play/coach/blunder.ts';
import { clearWelcome, loadWelcome } from '../tutorial/progress.ts';
import {
  download,
  exportName,
  minutesWords,
  timingStore,
  toCsv,
  toJson,
} from '../tutorial/timing.ts';
import type { TutorialTimingLog } from '../tutorial/types.ts';
import { Link } from '../router.tsx';
import {
  CHORE_GROUPS,
  TABLE_MODES,
  setHandsOn,
  tableModeOf,
  useHandsOn,
  withTableMode,
} from '../play/handsOn.ts';
import {
  BACK_KINDS,
  DEFAULT_BACKS,
  FACE_MODES,
  FX_MODES,
  clearCardBack,
  fileToBack,
  setCardBack,
  setFaceMode,
  setFx,
  useCardBacks,
  useFaceMode,
  useFx,
} from '../art/index.ts';
import { setHintOutlines, useHintOutlines } from '../art/hintOutlines.ts';
import { setPlaymatMode, usePlaymatMode } from '../art/playmatMode.ts';
import { switchSound, useSound } from '../sound/index.ts';
import { MainDeckSetting } from '../decks/MainDeckControls.tsx';
import { OfflineLine } from '../shell/OfflineLine.tsx';
import { DataSection } from './DataSection.tsx';
import { FriendsSection } from './FriendsSection.tsx';
import './settings.css';

const VERBOSITY: { v: Verbosity; label: string }[] = [
  { v: 'learner', label: 'Learner: evidence open, “next time” shown' },
  { v: 'standard', label: 'Standard: claim, certainty, line and outcome' },
  { v: 'terse', label: 'Terse: claim and outcome' },
];

const DETECTOR: { v: AlwaysOn; label: string }[] = [
  { v: 0, label: 'Ask me' },
  { v: 1, label: 'Tier 1 always on' },
  { v: 2, label: 'Tier 2 always on' },
];

function when(log: TutorialTimingLog): string {
  const d = new Date(log.startedAt);
  return Number.isNaN(d.getTime())
    ? log.startedAt
    : d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

/** `inGame`: shown over a game (its menu), so it has no page of its own and no way off it. */
export default function SettingsRoute({ inGame = false }: { inGame?: boolean }) {
  const [store] = useState(timingStore);
  const [profile, setProfile] = useState<CoachProfile>(loadProfile);
  const [runs, setRuns] = useState<TutorialTimingLog[]>(() => store.load());
  const [welcomeAsked, setWelcomeAsked] = useState(() => loadWelcome() !== null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [said, setSaid] = useState('');
  const faces = useFaceMode();
  const backs = useCardBacks();
  const fx = useFx();
  const hints = useHintOutlines();

  const change = (patch: Partial<CoachProfile>, words: string) => {
    const next = { ...loadProfile(), ...patch };
    saveProfile(next);
    setProfile(next);
    setSaid(words);
  };

  const exportRun = (log: TutorialTimingLog, ext: 'json' | 'csv') => {
    download(
      exportName(log, ext),
      ext === 'json' ? toJson(log) : toCsv(log),
      ext === 'json' ? 'application/json' : 'text/csv',
    );
    setSaid(`Exported ${ext.toUpperCase()} for the run of ${when(log)}.`);
  };

  const deleteRun = (log: TutorialTimingLog) => {
    const rest = store.load().filter((r) => r.runId !== log.runId);
    store.save(rest);
    setRuns(rest);
    setConfirming(null);
    setSaid(`Deleted the run of ${when(log)}.`);
  };

  const Page = inGame ? 'div' : 'main';
  return (
    <Page className={inGame ? 'settings' : 'page settings'} id={inGame ? undefined : 'main'}>
      {!inGame && <h1>Settings</h1>}
      <p className="lede">
        Stored in this browser only. Changes apply at once and to the next game you start.
      </p>
      <OfflineLine />

      {!inGame && (
        <nav aria-label="Settings sections" className="set-jump">
          <a href="#set-handson">Playing</a>
          <a href="#set-cards">Look</a>
          <a href="#set-coach">Coach</a>
          <a href="#set-main">Main deck</a>
          <a href="#set-data">Your data</a>
          <a href="#set-about">About</a>
        </nav>
      )}

      <HandsOnSection say={setSaid} />

      <section aria-labelledby="set-cards">
        <h2 id="set-cards">Look</h2>
        <fieldset className="set-faces" aria-describedby="set-faces-hint">
          <legend>Card faces</legend>
          <p id="set-faces-hint" className="subtle">
            How much of each card you see at a glance, everywhere cards are shown.
          </p>
          <More label="What each choice shows">
            <p>
              On the board, your hand, previews, the card browser, decks, Meta and guides. Full card
              shows the whole scan (every available scan carries a SAMPLE watermark). Art window
              shows the clean top of the art with the name below. Text first leads with the name and
              type. With Full card nothing is drawn over the card: live cost, power and state sit
              beside it. The other two show them on plates.
            </p>
          </More>
          <div className="set-seg">
            {FACE_MODES.map((o) => (
              <label key={o.v}>
                <input
                  type="radio"
                  name="set-faces"
                  value={o.v}
                  checked={faces === o.v}
                  onChange={() => {
                    setFaceMode(o.v);
                    setSaid(`Card faces: ${o.label}.`);
                  }}
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="set-faces" aria-describedby="set-fx-hint">
          <legend>Effects</legend>
          <p id="set-fx-hint" className="subtle">
            Movement that makes hits, K.O.s and the change of turn easier to notice. Calm turns it
            all off.
          </p>
          <More label="What counts as an effect">
            <p>
              Foil on rare cards, bursts for hits and K.O.s, the turn banner, the win celebration
              and the tutorial’s pulses. They never play when your device asks for reduced motion.
            </p>
          </More>
          <div className="set-seg">
            {FX_MODES.map((o) => (
              <label key={o.v}>
                <input
                  type="radio"
                  name="set-fx"
                  value={o.v}
                  checked={fx === o.v}
                  onChange={() => {
                    setFx(o.v);
                    setSaid(`Effects: ${o.label}.`);
                  }}
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="set-faces" aria-describedby="set-hints-hint">
          <legend>Hint outlines</legend>
          <p id="set-hints-hint" className="subtle">
            Shows what you can act on, so you never hunt for a legal move.
          </p>
          <More label="What is outlined">
            <p>
              A thin ring and a small mark on every card or pile you can act on. Off removes both.
              The card you selected, a battle and a hint you ask the coach for are still marked.
            </p>
          </More>
          <div className="set-seg">
            {[true, false].map((v) => (
              <label key={String(v)}>
                <input
                  type="radio"
                  name="set-hints"
                  checked={hints === v}
                  onChange={() => {
                    setHintOutlines(v);
                    setSaid(`Hint outlines: ${v ? 'On' : 'Off'}.`);
                  }}
                />
                {v ? 'On' : 'Off'}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="set-faces set-backs" aria-describedby="set-backs-hint">
          <legend>Card backs</legend>
          <p id="set-backs-hint" className="subtle">
            Make the table yours: your own image on face-down cards and DON!!.
          </p>
          <More label="About your own images">
            <p>
              Face-down cards show the official card backs, and DON!! cards the official DON!!
              front. To use an image of your own instead, pick a file from this device; it is stored
              in this browser only and is never uploaded.
            </p>
          </More>
          {BACK_KINDS.map((k) => (
            <div key={k.v} className="set-back">
              <img
                src={backs[k.v] ?? DEFAULT_BACKS[k.v]}
                alt=""
                width={45}
                height={63}
                data-own={backs[k.v] ? '' : undefined}
              />
              <div>
                <label htmlFor={`set-back-${k.v}`}>
                  {k.label} <span className="subtle">({k.where})</span>
                </label>
                <div className="set-back-acts">
                  <input
                    id={`set-back-${k.v}`}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const input = e.currentTarget;
                      const file = input.files?.[0];
                      if (!file) return;
                      fileToBack(file)
                        .then((url) =>
                          setSaid(
                            setCardBack(k.v, url)
                              ? `${k.label} set.`
                              : `${k.label} set for now; this browser would not store it.`,
                          ),
                        )
                        .catch(() => setSaid(`That file is not an image this browser can read.`))
                        .finally(() => {
                          input.value = '';
                        });
                    }}
                  />
                  {backs[k.v] && (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        clearCardBack(k.v);
                        setSaid(`${k.label}: back to the official one.`);
                      }}
                    >
                      Use the official one<span className="sr-only"> for {k.label}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </fieldset>
      </section>

      <section aria-labelledby="set-coach">
        <h2 id="set-coach">Coach</h2>
        <p className="subtle">
          The coach never speaks, opens or takes focus unless you ask. These are the things you can
          switch on.
        </p>
        <div className="set-row">
          <label htmlFor="set-verbosity">Coach verbosity</label>
          <select
            id="set-verbosity"
            value={profile.verbosity}
            onChange={(e) =>
              change(
                { verbosity: e.target.value as Verbosity },
                `Coach verbosity: ${e.target.value}.`,
              )
            }
          >
            {VERBOSITY.map((o) => (
              <option key={o.v} value={o.v}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="set-row">
          <label htmlFor="set-detector">Lethal detector</label>
          <select
            id="set-detector"
            value={profile.alwaysOn}
            onChange={(e) => {
              const v = Number(e.target.value) as AlwaysOn;
              change({ alwaysOn: v }, `Lethal detector: ${DETECTOR[v]!.label}.`);
            }}
          >
            {DETECTOR.map((o) => (
              <option key={o.v} value={o.v}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <Check
          id="set-blunder"
          checked={profile.blunder}
          label="Blunder warning"
          hint="Before you commit a clear mistake, such as giving up a lethal turn, the commit control asks you to confirm. Off by default."
          onChange={(c) => change({ blunder: c }, `Blunder warning: ${c ? 'on' : 'off'}.`)}
        />
        <Check
          id="set-donmath"
          checked={profile.donMath}
          label="DON!! math on the board"
          hint="Small “+4000 to stop” tags on legal targets while you give DON!! or pick an attacker."
          onChange={(c) => change({ donMath: c }, `DON!! math on the board: ${c ? 'on' : 'off'}.`)}
        />
        <Check
          id="set-alerts"
          checked={profile.alerts}
          label="Threat alerts"
          hint="A badge and a polite line when their board threatens lethal on their turn."
          onChange={(c) => change({ alerts: c }, `Threat alerts: ${c ? 'on' : 'off'}.`)}
        />
        <h3 id="set-muted">Warnings you muted</h3>
        {profile.muted.length === 0 ? (
          <p className="subtle">None. “Don’t warn me about this” on a warning adds it here.</p>
        ) : (
          <ul className="set-list" aria-labelledby="set-muted">
            {profile.muted.map((k) => (
              <li key={k}>
                <span>{KIND_WORDS[k] ?? k}</span>
                <button
                  type="button"
                  className="btn small"
                  onClick={() =>
                    change(
                      { muted: profile.muted.filter((m) => m !== k) },
                      `Warnings about ${KIND_WORDS[k] ?? k} are back on.`,
                    )
                  }
                >
                  Warn me again<span className="sr-only"> about {KIND_WORDS[k] ?? k}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <p>
          <button
            type="button"
            className="btn small"
            onClick={() => {
              const fresh = { ...DEFAULT_PROFILE, muted: [] };
              saveProfile(fresh);
              setProfile(fresh);
              setSaid('Coach settings are back to their defaults.');
            }}
          >
            Reset the coach to its defaults
          </button>
        </p>
      </section>

      <section aria-labelledby="set-main">
        <h2 id="set-main">Main deck</h2>
        <MainDeckSetting onSaid={setSaid} />
      </section>

      <FriendsSection />

      <section aria-labelledby="set-timing">
        <h2 id="set-timing">Tutorial timing</h2>
        <p className="subtle">
          The tutorial keeps the time you spent on each step, on this device only, for the last 20
          runs. Nothing is sent anywhere. Export a run to share it by hand.
        </p>
        {runs.length === 0 ? (
          <p>No tutorial runs are stored.</p>
        ) : (
          <ul className="set-list" aria-label="Tutorial runs">
            {[...runs].reverse().map((r) => {
              const done = r.steps.filter((s) => s.completedMs !== null).length;
              return (
                <li key={r.runId}>
                  <span>
                    {when(r)}: {done} of {r.steps.length} steps, {minutesWords(r.totalActiveMs)}{' '}
                    active{r.completedMs === null ? ', not finished' : ''}
                  </span>
                  <span className="set-btns">
                    <button
                      type="button"
                      className="btn small"
                      onClick={() => exportRun(r, 'json')}
                    >
                      Export JSON<span className="sr-only"> for {when(r)}</span>
                    </button>
                    <button type="button" className="btn small" onClick={() => exportRun(r, 'csv')}>
                      Export CSV<span className="sr-only"> for {when(r)}</span>
                    </button>
                    {confirming === r.runId ? (
                      <>
                        <button type="button" className="btn small" onClick={() => deleteRun(r)}>
                          Delete for good<span className="sr-only">: {when(r)}</span>
                        </button>
                        <button
                          type="button"
                          className="btn small"
                          onClick={() => setConfirming(null)}
                        >
                          Keep it
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => setConfirming(r.runId)}
                      >
                        Delete<span className="sr-only"> the run of {when(r)}</span>
                      </button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <DataSection say={setSaid} onChanged={() => setRuns(timingStore().load())} />

      <section aria-labelledby="set-welcome">
        <h2 id="set-welcome">Welcome</h2>
        <p>
          <button
            type="button"
            className="btn"
            aria-disabled={!welcomeAsked || undefined}
            onClick={() => {
              if (!welcomeAsked) return;
              clearWelcome();
              setWelcomeAsked(false);
              setSaid('The welcome question will show on the home page again.');
            }}
          >
            Show the welcome question
          </button>
        </p>
        {!welcomeAsked && (
          <p className="subtle">It will show on the home page the next time you open it.</p>
        )}
      </section>

      {!inGame && (
        <section aria-labelledby="set-about">
          <h2 id="set-about">About</h2>
          <p>
            <Link to="/about">About OPTCG Sim: version, credits, licenses and privacy</Link>
          </p>
        </section>
      )}

      <p className="sr-only" role="status" aria-live="polite" data-testid="settings-status">
        {said}
      </p>
    </Page>
  );
}

/**
 * The hands-on table (owner, 2026-12-07): the table's bookkeeping done by hand, group by group,
 * for games against the AI only; playmat mode; and sound. All can also be switched from the game's menu.
 */
function HandsOnSection({ say }: { say: (t: string) => void }) {
  const h = useHandsOn();
  const mode = tableModeOf(h);
  const [custom, setCustom] = useState(mode === 'custom');
  const mat = usePlaymatMode();
  const sound = useSound();
  return (
    <section aria-labelledby="set-handson">
      <h2 id="set-handson">Playing</h2>
      <fieldset className="set-faces" aria-describedby="set-table-hint">
        <legend>Hands-on table</legend>
        <p id="set-table-hint" className="subtle">
          Do the table’s chores yourself (drawing, DON!!, turning cards, clean-up) to build the
          habits a real table needs. Games against the AI only.{' '}
          {mode === 'custom'
            ? 'Now: your own mix, below.'
            : TABLE_MODES.find((m) => m.v === mode)!.hint}
        </p>
        <div className="set-seg">
          {TABLE_MODES.map((m) => (
            <label key={m.v}>
              <input
                type="radio"
                name="set-table"
                value={m.v}
                checked={mode === m.v}
                onChange={() => {
                  setHandsOn(withTableMode(h, m.v));
                  say(`Hands-on table: ${m.label}.`);
                }}
              />
              {m.label}
            </label>
          ))}
        </div>
        {h.on && (
          <button
            type="button"
            className="btn small set-customize"
            aria-expanded={custom}
            onClick={() => setCustom((c) => !c)}
          >
            Customize
          </button>
        )}
      </fieldset>
      {h.on && custom && (
        <fieldset className="set-handson-groups">
          <legend>What you do by hand</legend>
          {CHORE_GROUPS.map((g) => (
            <Check
              key={g.v}
              id={`set-handson-${g.v}`}
              checked={h.groups[g.v]}
              label={g.label}
              hint={g.hint}
              onChange={(on) => {
                setHandsOn({ ...h, groups: { ...h.groups, [g.v]: on } });
                say(`${g.label}: ${on ? 'by hand' : 'done for you'}.`);
              }}
            />
          ))}
        </fieldset>
      )}
      <fieldset className="set-faces" aria-describedby="set-mat-hint">
        <legend>Playmat mode</legend>
        <p id="set-mat-hint" className="subtle">
          The board fills the screen, with no side panel. The log and the menu are a tap away. The
          coach is in the side panel: turn this off to use it.
        </p>
        <div className="set-seg">
          {[true, false].map((v) => (
            <label key={String(v)}>
              <input
                type="radio"
                name="set-mat"
                checked={mat === v}
                onChange={() => {
                  setPlaymatMode(v);
                  say(`Playmat mode: ${v ? 'On' : 'Off'}.`);
                }}
              />
              {v ? 'On' : 'Off'}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="set-faces" aria-describedby="set-sound-hint">
        <legend>Sound effects</legend>
        <p id="set-sound-hint" className="subtle">
          Quiet sounds for cards, attacks, hits, turns and lesson steps. Your own music keeps
          playing.
        </p>
        <More label="About sound">
          <p>
            Everything you hear is also shown on the board. On an iPhone, the silent switch turns
            them off too. To change how loud they are, use your device’s volume.
          </p>
        </More>
        <div className="set-seg">
          {[true, false].map((v) => (
            <label key={String(v)}>
              <input
                type="radio"
                name="set-sound"
                checked={sound === v}
                onChange={() => {
                  switchSound(v);
                  say(`Sound effects: ${v ? 'On' : 'Off'}.`);
                }}
              />
              {v ? 'On' : 'Off'}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}

function Check({
  id,
  checked,
  label,
  hint,
  onChange,
}: {
  id: string;
  checked: boolean;
  label: string;
  hint: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="set-row set-check">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        aria-describedby={`${id}-hint`}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div>
        <label htmlFor={id}>{label}</label>
        <p className="subtle" id={`${id}-hint`}>
          {hint}
        </p>
      </div>
    </div>
  );
}
