/**
 * The watch page's rail (beside the board, in place of the log and the decision panel): the pace
 * controls, the hand of the side the board does not show, the latest decision with the AI's reason
 * and search figures, every decision so far, and the flags the owner writes for us to refine the
 * AI and the decks from.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { PlayerId } from '@optcg/engine';
import { SPEEDS, speedLabel, type GameController } from '../play/game/controller.ts';
import { other } from '../play/game/text.ts';
import { tierWord, type DecisionRow, type Flag } from './model.ts';
import type { Pace, Playback } from './playback.ts';

export function decisionRows(ctl: GameController): DecisionRow[] {
  const lines = ctl.logLines();
  // A move's own line: the first by its actor. An End turn is followed, at the same index, by the
  // lines of the next turn's start (the other player's draw), which are not this decision's.
  const textAt = new Map<number, { text: string; actor: string | null }[]>();
  for (const l of lines)
    if (l.kind === 'move') textAt.set(l.index, [...(textAt.get(l.index) ?? []), l]);
  const own = (index: number, seat: string) =>
    textAt.get(index)?.find((l) => l.actor === seat || l.actor === null)?.text ?? '';
  return ctl.decisions.map((d) => ({
    index: d.index,
    move: d.move,
    seat: d.seat,
    turn: d.turn,
    kind: d.kind,
    text: own(d.move, d.seat),
    explanation: d.explanation,
    options: d.options,
    ms: d.ms,
    ...(d.stats ? { rollouts: d.stats.rollouts, planned: d.stats.planned } : {}),
    action: d.action,
  }));
}

/** What the AI chose in words when its move left no line of its own (a pass, a skipped window). */
export function actionWords(r: DecisionRow): string {
  const a = r.action;
  switch (a.type) {
    case 'endTurn':
      return 'Ended its turn.';
    case 'endCounter':
      return 'Played no more Counters.';
    case 'block':
      return a.blocker ? 'Blocked.' : 'Did not block.';
    case 'optional':
      return a.accept ? 'Used the effect.' : 'Did not use the effect.';
    case 'trigger':
      return a.activate ? 'Activated the [Trigger].' : 'Did not activate the [Trigger].';
    case 'mulligan':
      return a.redraw ? 'Redrew its opening hand.' : 'Kept its opening hand.';
    default:
      return r.kind === 'main' ? 'Made a move.' : `Answered a ${r.kind} decision.`;
  }
}

export function WatchPanel({
  ctl,
  flags,
  setFlag,
  onCopy,
  onDownload,
  onAgain,
  onNewSeed,
  onChange,
  copied,
  playback,
  pace,
  setPace,
}: {
  ctl: GameController;
  playback: Playback;
  /** What Play runs at. */
  pace: Pace;
  setPace: (pace: Pace) => void;
  flags: ReadonlyMap<number, Flag>;
  setFlag: (index: number, note: string | null) => void;
  onCopy: () => void;
  onDownload: () => void;
  onAgain: () => void;
  onNewSeed: () => void;
  onChange: () => void;
  copied: boolean;
}) {
  useSyncExternalStore(ctl.subscribe, ctl.getVersion);
  // The decisions grow in place on the controller: read them each render (the log is cached).
  const rows = decisionRows(ctl);
  const [picked, setPicked] = useState<number | null>(null);
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const me = ctl.me;
  const them = other(me);
  const names = ctl.config.names;
  const view = ctl.session.view(them);
  const result = ctl.session.view('p1').result;
  const theirHand = view.zones[them].hand;
  const latest = rows.at(-1) ?? null;
  const shown = (picked !== null ? rows.find((r) => r.index === picked) : null) ?? latest;
  const following = picked === null;
  const listRef = useRef<HTMLOListElement>(null);
  // Move by move (D10: "Next move"): the game stops before each main-phase move.
  const stepping = ctl.speed === 'step';
  useEffect(() => {
    // Follow the newest decision unless one was picked to read.
    // (The list alone: on the mat what it is in scrolls too, and has the reason.)
    const list = listRef.current;
    if (following && list) list.scrollTop = list.scrollHeight;
  }, [rows.length, following]);

  const turn = ctl.session.view('p1').turn;
  const active = turn.activePlayer;
  const status = result
    ? 'winner' in result
      ? `${names[result.winner]} won on turn ${turn.number}.`
      : `A draw on turn ${turn.number}.`
    : turn.phase === 'setup' && ctl.speed === 'step' && ctl.stepWaiting
      ? 'Stopped before the first move. Press Next move to see one move, or Play.'
      : turn.phase === 'setup'
        ? 'Setting up.'
        : ctl.thinking
          ? `${names[active]} is thinking…`
          : ctl.paused
            ? 'Paused.'
            : ctl.speed === 'step' && ctl.stepWaiting
              ? 'Stopped before the next move.'
              : ctl.skipping
                ? 'Skipping to the end…'
                : `Turn ${turn.number}: ${names[active]}’s turn.`;
  const listed = onlyFlagged ? rows.filter((r) => flags.has(r.index)) : rows;
  const flag = shown ? flags.get(shown.index) : undefined;

  return (
    <section className="watch" aria-labelledby="watch-h" data-testid="watch-panel">
      <header className="watch-head">
        <h2 id="watch-h" className="watch-title">
          Watching {names.p1} ({tierWord(ctl.tierOf('p1'))}) and {names.p2} (
          {tierWord(ctl.tierOf('p2'))})
        </h2>
        <p className="watch-status" role="status" data-testid="watch-status">
          {status}
        </p>
        {!result && (
          <>
            <div className="watch-controls" role="group" aria-label="Playback">
              {stepping ? (
                <button
                  type="button"
                  className="btn small watch-ctl on-plate"
                  onClick={playback.play}
                >
                  <Icon d="M4 2.5v11l9-5.5z" /> Play
                </button>
              ) : (
                <button
                  type="button"
                  className="btn small watch-ctl on-plate"
                  onClick={playback.pause}
                  aria-keyshortcuts="K"
                >
                  <Icon d={ctl.paused ? 'M4 2.5v11l9-5.5z' : 'M4 3h3v10H4zM9 3h3v10H9z'} />{' '}
                  {ctl.paused ? 'Resume' : 'Pause'} <kbd>K</kbd>
                </button>
              )}
              <button
                type="button"
                className="btn small watch-ctl watch-next on-plate"
                onClick={playback.next}
                disabled={stepping && !ctl.stepWaiting}
                aria-keyshortcuts="."
                data-testid="watch-next"
              >
                <Icon d="M3 2.5v11l8-5.5zM11.5 3H14v10h-2.5z" /> Next move <kbd>.</kbd>
              </button>
              <button
                type="button"
                className="btn small watch-ctl"
                onClick={() => ctl.skip()}
                disabled={ctl.skipping}
                aria-keyshortcuts="S"
              >
                Skip to the end <kbd>S</kbd>
              </button>
            </div>
            <div className="watch-pace">
              <span className="watch-h2" id="watch-pace-l">
                Pace
              </span>
              <div className="speed" role="radiogroup" aria-labelledby="watch-pace-l">
                {SPEEDS.filter((s) => s !== 'step').map((s) => (
                  <button
                    key={String(s)}
                    type="button"
                    role="radio"
                    // While stopped, the pace is the one Play will run at; choosing one does not
                    // start the game (follow-up slice B).
                    aria-checked={stepping ? pace === s : ctl.speed === s}
                    className="seg"
                    onClick={() => (stepping ? setPace(s) : ctl.setSpeed(s))}
                  >
                    {speedLabel(s)}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
        {result && (
          <div className="watch-controls">
            <button type="button" className="btn small primary" onClick={onAgain}>
              Watch it again
            </button>
            <button type="button" className="btn small" onClick={onNewSeed}>
              New game, new seed
            </button>
            <button type="button" className="btn small" onClick={onChange}>
              Change decks
            </button>
          </div>
        )}
      </header>

      <div className="watch-detail" data-testid="watch-detail" aria-live="off">
        <div className="watch-hand-head">
          <h3 className="watch-h2">{following ? 'Latest decision' : 'Decision you picked'}</h3>
          <span className="watch-head-acts">
            {!following && (
              <button type="button" className="linkbtn" onClick={() => setPicked(null)}>
                Follow the latest
              </button>
            )}
            {shown && !flag && (
              <button
                type="button"
                className="btn small"
                onClick={() => {
                  // Hold the game and this decision while the note is written.
                  setFlag(shown.index, '');
                  setPicked(shown.index);
                  if (!ctl.paused && !result) ctl.togglePause();
                  // The note is under the reasons: in a low panel it would open out of sight.
                  requestAnimationFrame(() =>
                    document.querySelector('.watch-flag')?.scrollIntoView({ block: 'nearest' }),
                  );
                }}
                data-testid="watch-flag"
              >
                ⚑ Flag
                <span className="sr-only"> this decision</span>
              </button>
            )}
          </span>
        </div>
        {!shown ? (
          <p className="subtle">No decision yet.</p>
        ) : (
          <>
            <p className="watch-move" title={shown.text || actionWords(shown)}>
              <span className={`chip ${shown.seat === me ? 'outline' : ''}`}>
                {names[shown.seat]}
              </span>{' '}
              Turn {shown.turn} · {shown.text || actionWords(shown)}
            </p>
            {shown.explanation ? (
              <>
                <p className="watch-claim">{shown.explanation.claim}</p>
                {shown.explanation.evidence.length > 0 && (
                  <ul className="watch-evidence">
                    {shown.explanation.evidence.map((e, i) => (
                      <li key={i}>{e.text}</li>
                    ))}
                  </ul>
                )}
                {shown.explanation.line && shown.explanation.line.length > 1 && (
                  <p className="subtle small">
                    Its line: {shown.explanation.line.map((m) => m.text).join(' → ')}
                  </p>
                )}
                {shown.explanation.outcome && (
                  <p className="subtle small">Expected: {shown.explanation.outcome}</p>
                )}
              </>
            ) : (
              <p className="subtle">It gave no reason for this one.</p>
            )}
            <p className="subtle small" data-testid="watch-figures">
              {shown.options === 1
                ? 'Forced: the only legal answer.'
                : `${shown.options} legal answers`}
              {shown.rollouts ? ` · ${shown.rollouts.toLocaleString()} rollouts` : ''}
              {shown.planned ? ' · from its turn plan' : ''}
              {shown.ms ? ` · ${shown.ms} ms` : ''} · action {shown.index}
            </p>
            {flag && (
              <FlagEditor
                key={shown.index}
                index={shown.index}
                flag={flag}
                who={names[shown.seat]}
                setFlag={setFlag}
              />
            )}
          </>
        )}
      </div>

      <div className="watch-hand">
        <div className="watch-hand-head">
          <h3 className="watch-h2">
            {names[them]}’s hand ({theirHand.length})
          </h3>
          <button
            type="button"
            className="linkbtn"
            onClick={() => ctl.watchFrom(them)}
            data-testid="watch-flip"
          >
            Watch from {names[them]}’s side
          </button>
        </div>
        <ul className="watch-cards" aria-label={`${names[them]}’s hand`}>
          {theirHand.map((c) => {
            const card = c.card ? ctl.cards.get(c.card) : undefined;
            return (
              <li key={c.handle} title={card?.effectText ?? ''}>
                {card ? (
                  <>
                    <span className="watch-cost">{card.cost ?? '–'}</span> {card.name}
                    {card.counter ? <span className="subtle"> · +{card.counter}</span> : null}
                  </>
                ) : (
                  'Unknown card'
                )}
              </li>
            );
          })}
          {theirHand.length === 0 && <li className="subtle">Empty</li>}
        </ul>
      </div>

      <div className="watch-list-wrap">
        <div className="watch-hand-head">
          <h3 className="watch-h2">Decisions ({rows.length})</h3>
          <label className="watch-only">
            <input
              type="checkbox"
              checked={onlyFlagged}
              onChange={(e) => setOnlyFlagged(e.target.checked)}
            />{' '}
            Flagged only ({flags.size})
          </label>
        </div>
        <ol className="watch-list" ref={listRef} data-testid="watch-list">
          {listed.map((r) => (
            <li key={r.index}>
              <button
                type="button"
                className={`watch-row ${shown?.index === r.index ? 'on' : ''} ${r.seat === me ? 'mine' : ''}`}
                aria-pressed={shown?.index === r.index}
                onClick={() => setPicked(r.index === latest?.index ? null : r.index)}
              >
                <span className="watch-row-who">
                  {flags.has(r.index) && <span aria-label="Flagged">⚑ </span>}T{r.turn}{' '}
                  {names[r.seat]}
                </span>
                <span className="watch-row-what">{r.text || actionWords(r)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <footer className="watch-foot" aria-labelledby="watch-export-h">
        <h3 className="watch-h2" id="watch-export-h">
          Export
        </h3>
        <div className="watch-foot-btns">
          <button
            type="button"
            className="btn small"
            onClick={onDownload}
            data-testid="watch-export"
            title="A file with every decision, its reason, your flags and the game record"
          >
            <Icon d="M8 2v8m0 0L4.5 6.5M8 10l3.5-3.5M3 13h10" stroke /> Export this game (.json)
          </button>
          <button type="button" className="btn small" onClick={onCopy} data-testid="watch-copy">
            {copied ? 'Copied' : `Copy notes (${flags.size} flagged)`}
          </button>
        </div>
      </footer>
    </section>
  );
}

/** A 16px control mark, drawn in the text color. */
function Icon({ d, stroke }: { d: string; stroke?: boolean }) {
  return (
    <svg
      className="watch-ico"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      aria-hidden="true"
      fill={stroke ? 'none' : 'currentColor'}
      stroke={stroke ? 'currentColor' : 'none'}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

function FlagEditor({
  index,
  flag,
  who,
  setFlag,
}: {
  index: number;
  flag: Flag;
  who: string;
  setFlag: (index: number, note: string | null) => void;
}) {
  const [note, setNote] = useState(flag.note);
  return (
    <div className="watch-flag">
      <label className="field">
        <span>Your note on {who}’s decision (what it should have done, and why)</span>
        <textarea
          className="input"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => setFlag(index, note)}
          data-testid="watch-note"
        />
      </label>
      <button type="button" className="linkbtn" onClick={() => setFlag(index, null)}>
        Remove the flag
      </button>
    </div>
  );
}

export type { PlayerId };
