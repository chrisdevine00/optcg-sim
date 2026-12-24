/**
 * The coach panel (learning-ui §2.1, board.md §3.13): a strip in the rail between the log and the
 * decision panel, opening to a section (Hint, Why, Lethal, Math or Tempo), or tall for tier 3 and
 * the guided count. It never takes focus, opens by itself or makes a sound unless the player asked
 * (§2.2): the only unprompted signals are badges, and a polite line for a feature the player has
 * switched on.
 */
import { useEffect, useRef, type ComponentProps } from 'react';
import type { G } from '../game/ui.ts';
import { lazyPiece } from '../piece.tsx';
import type { CoachTab } from './profile.ts';
import { lethalBadge, type Badge } from './badge.ts';
import type { CoachSections } from './CoachSections.tsx';
import { HintBody } from './HintSection.tsx';
import { tempoBadge } from './tempo.ts';
import './coach.css';

// Fetched once, as this module loads with the board; see CoachSections.tsx.
let sectionsLoad: Promise<typeof import('./CoachSections.tsx')> | null = null;
const loadSections = () =>
  (sectionsLoad ??= import('./CoachSections.tsx').catch((e: unknown) => {
    sectionsLoad = null; // The next one asks again.
    throw e;
  }));
const Sections = lazyPiece<ComponentProps<typeof CoachSections>>(() =>
  loadSections().then((m) => ({ default: m.CoachSections })),
);
// Start the fetch now, not on the first click.
void loadSections().catch(() => undefined);

export type CoachMode = 'strip' | 'open' | 'tall';

export const STRIP_H = 48;

/** The Hint button's badge: a finished hint is "ready"; a stale one says so. */
function hintBadge(g: G): Badge | null {
  const c = g.ctl.coach;
  const h = c.hint;
  if (h.status === 'ready')
    return c.hintProgress().stale ? { glyph: '⚠', text: 'old' } : { glyph: '', text: 'ready' };
  if (h.status === 'thinking' || h.status === 'waiting') return { glyph: '…', text: 'wait' };
  return null;
}

/** The Lethal button's badge on their turn: a threat found, when the player switched alerts on. */
function threatBadge(g: G): Badge | null {
  const c = g.ctl.coach;
  if (!c.profile.alerts || c.threat.status !== 'ready' || c.threat.result?.status !== 'proven')
    return null;
  return { glyph: '▲', text: 'Threat' };
}

const BUSY_REASON = 'Not available while a decision is open. Finish the decision, then press it.';

export function CoachPanel({
  g,
  top,
  height,
  mode,
  decisionTall = false,
  onWhy,
}: {
  g: G;
  top: number;
  height: number;
  mode: CoachMode;
  /**
   * A tall decision panel owns the rail (M7-R2): Why, Math and Tempo have no room to show their
   * content, so their buttons say so and do nothing (no profile write, nothing opens later). The
   * hint shows inside the decision body and the Lethal button says where its line will be.
   */
  decisionTall?: boolean;
  /** Open the last AI move's explanation (W). */
  onWhy: () => void;
}) {
  const coach = g.ctl.coach;
  const resultRef = useRef<HTMLDivElement>(null);
  const { profile } = coach;
  const open = mode !== 'strip';
  const lethalB = lethalBadge(coach) ?? threatBadge(g);
  const canLethal = coach.supported;
  const canHint = coach.hintSupported;
  const hasWhy = g.ctl.lastWhy() !== null && !g.ctl.hotseat;
  const hintB = hintBadge(g);
  const tempoB = coach.tempo ? tempoBadge(coach.tempo.ledger) : null;
  // A deck with no combos written has no Combos tab: a remembered one falls back to the hint.
  const tab: CoachTab = profile.tab === 'combos' && !g.combos ? 'hint' : profile.tab;
  const combosReady = g.combos?.now.filter((c) => c.state.ready).length ?? 0;

  // Focus goes to the section's result only when the player pressed a coach key (§2.1).
  const signal = coach.focusSignal;
  useEffect(() => {
    if (signal === 0) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    const go = () => {
      if (gone) return;
      t = setTimeout(() => {
        // In the guided count, focus goes to the current question (accessibility §4.3).
        const q = document.querySelector<HTMLElement>('.guided-q');
        (q ?? resultRef.current)?.focus();
      }, 40);
    };
    // The sections are their own chunk: wait for it, so the result is there to take focus.
    void loadSections().then(go, go);
    return () => {
      gone = true;
      clearTimeout(t);
    };
  }, [signal]);

  const pick = (t: CoachTab) => {
    if (decisionTall && t !== 'hint') return;
    if (open && profile.tab === t) coach.toggle();
    else coach.setProfile({ expanded: true, tab: t });
  };

  // Not available while a decision is tall: said to a screen reader and on hover, never silent.
  const busyProps = decisionTall
    ? ({
        'aria-disabled': true,
        'aria-describedby': 'coach-busy',
        title: BUSY_REASON,
        'data-busy': 'true',
      } as const)
    : {};

  return (
    <section
      className={`coach ${mode}`}
      style={{ top, height }}
      aria-label="Coach"
      data-mode={mode}
    >
      <div
        className={`coach-strip${g.combos ? ' six' : ''}`}
        role="group"
        aria-label="Coach sections"
      >
        {canHint && (
          <button
            type="button"
            className="coach-btn"
            id="coach-hint"
            aria-pressed={open && tab === 'hint'}
            aria-describedby="coach-key-h"
            onClick={() => pick('hint')}
          >
            Hint
            {hintB && (
              <span className="coach-badge" data-testid="hint-badge">
                {hintB.glyph && <span aria-hidden="true">{hintB.glyph}</span>}
                <span className={hintB.glyph ? 'sr-only' : undefined}>{hintB.text}</span>
              </span>
            )}
          </button>
        )}
        {hasWhy && (
          <button
            type="button"
            className="coach-btn"
            aria-pressed={open && !decisionTall && tab === 'why'}
            {...busyProps}
            onClick={() => pick('why')}
          >
            Why
          </button>
        )}
        {canLethal && (
          <button
            type="button"
            className="coach-btn"
            id="coach-lethal"
            aria-pressed={open && tab === 'lethal'}
            aria-describedby="coach-key-l"
            onClick={() => {
              // A press of the button is a press of L: it reveals the next tier.
              coach.press();
            }}
          >
            Lethal
            {lethalB && (
              <span className="coach-badge" data-testid="lethal-badge">
                {lethalB.glyph && <span aria-hidden="true">{lethalB.glyph} </span>}
                {lethalB.text}
              </span>
            )}
          </button>
        )}
        {canLethal && (
          <button
            type="button"
            className="coach-btn"
            id="coach-math"
            aria-pressed={open && !decisionTall && tab === 'math'}
            {...busyProps}
            onClick={() => pick('math')}
          >
            Math
          </button>
        )}
        {canLethal && (
          <button
            type="button"
            className="coach-btn"
            id="coach-tempo"
            aria-pressed={open && !decisionTall && tab === 'tempo'}
            {...busyProps}
            onClick={() => pick('tempo')}
          >
            Tempo
            {tempoB && (
              <span className="coach-badge neutral" data-testid="tempo-badge">
                {tempoB}
              </span>
            )}
          </button>
        )}
        {g.combos && (
          <button
            type="button"
            className="coach-btn"
            id="coach-combos"
            aria-pressed={open && !decisionTall && tab === 'combos'}
            {...busyProps}
            onClick={() => pick('combos')}
          >
            Combos
            {combosReady > 0 && (
              <span className="coach-badge neutral" data-testid="combos-badge">
                {combosReady}
                <span className="sr-only"> ready</span>
              </span>
            )}
          </button>
        )}
        {decisionTall && (
          <span id="coach-busy" className="sr-only">
            {BUSY_REASON}
          </span>
        )}
        {/* NVDA takes H, L and C once focus is in the coach (L-SR12): say where they work. */}
        {canHint && (
          <span id="coach-key-h" className="sr-only">
            The H key works from the board. Here, press Enter.
          </span>
        )}
        {canLethal && (
          <span id="coach-key-l" className="sr-only">
            The L key works from the board. Here, press Enter.
          </span>
        )}
        <span className="spacer" />
        <button
          type="button"
          className="iconbtn coach-chevron"
          aria-expanded={open}
          aria-controls="coach-body"
          aria-label={open ? 'Collapse the coach' : 'Open the coach'}
          aria-describedby="coach-key-c"
          onClick={() => coach.toggle()}
        >
          {open ? '▾' : '▴'}
        </button>
        <span id="coach-key-c" className="sr-only">
          The C key works from the board. Here, press Enter.
        </span>
      </div>
      {open && (
        <div className="coach-body" id="coach-body">
          {tab === 'hint' ? (
            canHint ? (
              <HintBody g={g} />
            ) : (
              <p className="subtle">The hint is for games against the AI.</p>
            )
          ) : (
            <Sections
              props={{ g, tab, resultRef, onWhy }}
              failed={(again) => (
                <p role="alert">
                  The coach did not load.{' '}
                  <button type="button" className="linkbtn" onClick={again}>
                    Try again
                  </button>
                </p>
              )}
            />
          )}
        </div>
      )}
    </section>
  );
}
