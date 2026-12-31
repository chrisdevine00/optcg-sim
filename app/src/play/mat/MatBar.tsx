/* What the game takes from this chunk besides the bar (Game.tsx, `Mat`). */
export { charRow, layoutOnMat } from '../board/matLayout.ts';
export { matDock } from './dockPlace.ts';
export { counterEvent, endTurnWaits, watchNext } from './barContent.tsx';
export { MatBoard } from './MatBoard.tsx';
export { MatHold } from './MatHold.tsx';
export { MatNotes } from './MatNotes.tsx';
export { DrawerHead, drawerPlace } from './MatWatch.tsx';
export type { Tray } from './MatTray.tsx';

/**
 * The bar between the two sides: whose turn it is, the one thing that is asked or the last move, and
 * the buttons that answer (barContent.tsx). It is also the page's decision panel: `#decision`, its
 * heading, and "Decision actions" for the keys.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../../art/Icon.tsx';
import { fxOn } from '../../art/effects.ts';
import type { Rect } from '../board/layout.ts';
import { num } from '../game/text.ts';
import type { G } from '../game/ui.ts';
import { barContent, type BarBtn, type BarExtras } from './barContent.tsx';
import './mat.css';

/** A question is read before it can be answered. */
const READ_MS = 480;
/** End turn where another button was: a second tap on that one must not end the turn. */
const SWAP_MS = 800;
/** How long the number of an attack that failed stays. */
const HELD_MS = 1000;

/** How long the name plate of a turn takes across the mat (mat.css, `turn-sweep`). */
const PLATE_MS = 1350;

const at = (r: Rect) => ({ left: r.x, top: r.y, width: r.w, height: r.h });
const QUESTIONS = ['block', 'counter', 'trigger', 'optional', 'choose', 'order'];

export interface MatBarProps extends Omit<BarExtras, 'ask' | 'setAsk' | 'page' | 'setPage'> {
  g: G;
  /** (Both pass the button: Safari does not focus one that is tapped.) */
  onLog: (button: HTMLElement) => void;
  menuOpen: boolean;
  onMenu: (button: HTMLElement) => void;
  /** The pointer or focus reached End turn (the blunder guard primes). */
  onCommitIntent?: (() => void) | undefined;
  /** The warning about the move about to be made. */
  note?: ReactNode;
  /** Counts up as a decision comes: the focus moves here. */
  focusSignal: number;
}

export function MatBar({
  g,
  onLog,
  menuOpen,
  onMenu,
  onCommitIntent,
  note,
  focusSignal,
  ...x
}: MatBarProps) {
  const { view } = g;
  const { bar, menu, shape, page } = g.L.mat!;
  const box = useRef<HTMLElement>(null);
  const head = useRef<HTMLHeadingElement>(null);

  // What was asked about, or paged to, belongs to one question.
  const uiKey = 'handle' in g.ui ? g.ui.handle : g.ui.kind;
  const key = `${g.ctl.session.actionCount}|${view.decision?.kind ?? ''}|${uiKey}|${g.staging.blocker ?? ''}|${g.staging.counters.length}`;
  const [own, setOwn] = useState<{ key: string; ask: BarExtras['ask']; page: number }>({
    key,
    ask: null,
    page: 0,
  });
  const now = own.key === key ? own : { key, ask: null, page: 0 };
  const v = barContent(g, {
    ...x,
    ask: now.ask,
    setAsk: (ask) => setOwn({ ...now, ask }),
    page: now.page,
    setPage: (n) => setOwn({ ...now, page: n }),
  });

  // What comes unasked waits a moment before it can be tapped.
  const d = view.decision;
  const asks = g.mine && !view.result && !!d && QUESTIONS.includes(d.kind);
  const question = !asks
    ? ''
    : view.battle && (d.kind === 'block' || d.kind === 'counter')
      ? `battle ${view.turn.number} ${view.battle.attacker} ${view.zones[g.me].life.length}`
      : `${g.ctl.session.actionCount} ${d.prompt}`;
  const ends = v.buttons.at(-1)?.id === 'endturn-btn';
  // (Asked once more, the button that loses the game takes the place of the one just tapped.)
  const sig = question ? `${question} ${now.ask ?? ''}` : ends ? `end ${view.turn.number}` : '';
  const [settled, setSettled] = useState(sig);
  useEffect(() => {
    if (settled === sig) return;
    const t = setTimeout(() => setSettled(sig), sig === '' ? 0 : question ? READ_MS : SWAP_MS);
    return () => clearTimeout(t);
  }, [settled, sig, question]);
  const waits = settled !== sig && sig !== '';

  // The attack that failed: its number stays a moment after the battle is over.
  const fighting = !!view.battle && !view.result;
  const [held, setHeld] = useState<number | null>(null);
  if (fighting && v.number !== undefined && v.number !== held) setHeld(v.number);
  useEffect(() => {
    if (fighting || held === null) return;
    const t = setTimeout(() => setHeld(null), HELD_MS);
    return () => clearTimeout(t);
  }, [fighting, held]);
  const number = v.number ?? (!fighting && !question && held !== null && held >= 0 ? held : null);

  useEffect(() => {
    if (focusSignal === 0) return;
    // Focus the answer when there is one (accessibility §3.2), else the heading.
    const t = setTimeout(
      () => (box.current?.querySelector<HTMLElement>('[data-autofocus]') ?? head.current)?.focus(),
      30,
    );
    return () => clearTimeout(t);
  }, [focusSignal]);

  // A turn starts: its name sweeps across the mat (owner, 2026-12-31). Not for a turn gone back to,
  // nor with Effects "Calm" or reduced motion: the bar says whose turn it is.
  const [plate, setPlate] = useState<{ turn: number; label: string; tone: string } | null>(null);
  const [turn, setTurn] = useState(view.turn.number);
  if (turn !== view.turn.number) {
    setTurn(view.turn.number);
    const starts = view.turn.number > turn && !view.result && fxOn();
    setPlate(starts ? { turn: view.turn.number, label: v.label, tone: v.tone } : null);
  }
  useEffect(() => {
    if (!plate) return;
    const t = setTimeout(() => setPlate(null), PLATE_MS);
    return () => clearTimeout(t);
  }, [plate]);

  const thinking = !g.mine && !view.result && (g.ctl.thinking || !!g.ctl.considering);
  const long = (v.title.length ?? 0) > (shape === 'phone' ? 95 : 130);
  const words = (
    <span className={`bar-words${long ? ' long' : ''}`}>
      {v.message}
      {(v.log || v.card) && v.message !== null && <Icon name="right" size="0.85em" />}
    </span>
  );
  return (
    <>
      <div className={`bar-sheet ${shape}`} style={at(bar)} aria-hidden="true" />
      {plate && (
        <div
          key={plate.turn}
          className={`mat-turn ${plate.tone} ${shape}`}
          style={{ top: bar.y - 5, height: bar.h + 10 }}
          aria-hidden="true"
        >
          {plate.label}
        </div>
      )}
      <section
        id="decision"
        ref={box}
        className={`mat-bar ${shape}${waits && question ? ' asking' : ''}`}
        style={at(bar)}
        aria-labelledby="decision-title"
        data-kind={
          g.ctl.newHand
            ? 'newHand'
            : g.mine
              ? (d?.kind ?? 'none')
              : view.result
                ? 'over'
                : 'waiting'
        }
        data-mode={g.ui.kind}
      >
        <h2 id="decision-title" ref={head} tabIndex={-1} className="sr-only">
          {v.title}
        </h2>
        <div className="bar-turn" aria-hidden="true">
          <span key={v.label} className={`bar-label ${v.tone}`}>
            {v.label}
          </span>
          <span className="bar-sub">
            {v.sub}
            {thinking && (
              <span className="bar-dots">
                <i />
                <i />
                <i />
              </span>
            )}
          </span>
        </div>
        <div className="bar-say">
          {v.who && <span className="bar-who">{v.who}</span>}
          {number !== null && (
            <span
              key={number}
              className={`bar-num num ${number < 0 ? 'bad' : 'good'}`}
              data-testid="battle-number"
              aria-hidden="true"
            >
              {number < 0 ? '−' : '+'}
              {num(Math.abs(number))}
            </span>
          )}
          {v.log ? (
            <button
              type="button"
              className="mat-last"
              data-testid="mat-last"
              aria-haspopup="dialog"
              aria-describedby="mat-last-text"
              onClick={(e) => onLog(e.currentTarget)}
            >
              <span className="sr-only">Open the event log</span>
              <span id="mat-last-text" aria-hidden="true">
                {words}
              </span>
            </button>
          ) : v.card ? (
            <button
              type="button"
              className="mat-last bar-card"
              onClick={() => g.openInspector(v.card!)}
            >
              <span className="sr-only">Show the card: </span>
              {words}
            </button>
          ) : (
            v.message && <p className="bar-text">{words}</p>
          )}
        </div>
        <div
          className="bar-btns"
          // Focus mode here lets NVDA pass the buttons' single-key shortcuts to the page.
          role="application"
          aria-roledescription="decision actions"
          aria-label="Decision actions"
          onPointerEnter={onCommitIntent}
          onFocusCapture={onCommitIntent}
        >
          {v.buttons.map((b, i) => (
            <BarButton key={b.id ?? i} b={b} waits={waits} />
          ))}
        </div>
      </section>
      <button
        type="button"
        className="iconbtn mat-menu"
        style={at(menu)}
        aria-label="Game menu"
        title="Game menu"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={(e) => onMenu(e.currentTarget)}
      >
        <Icon name="dots" size={26} />
      </button>
      {v.options && (
        <div
          className="bar-options"
          role="group"
          aria-label="Options"
          style={{
            bottom: g.L.H - bar.y + 6,
            left: page.x + 8,
            width: page.w - 16,
            maxHeight: bar.y - page.y - 16,
          }}
        >
          <ul>
            {v.options.map((o, i) => (
              <li key={i}>
                <button type="button" className="bbtn line" id={`option-${i}`} onClick={o.onClick}>
                  {o.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {note && (
        <div
          className="mat-note"
          style={{ right: g.L.W - bar.x - bar.w, bottom: g.L.H - bar.y + 6 }}
        >
          {note}
        </div>
      )}
    </>
  );
}

function BarButton({ b, waits }: { b: BarBtn; waits: boolean }) {
  const off = b.disabled ?? false;
  return (
    <button
      type="button"
      id={b.id}
      className={`bbtn ${b.look}`}
      data-testid={b.id === 'endturn-btn' ? 'end-turn' : undefined}
      data-autofocus={b.autoFocus ? '' : undefined}
      data-waits={waits || undefined}
      aria-disabled={off || undefined}
      aria-describedby={b.describedBy}
      title={b.title}
      aria-keyshortcuts={b.key && b.key.length === 1 ? b.key : undefined}
      onClick={(e) => {
        // (A key's click has no `detail`, and was not meant for what was there before.)
        if (!off && !(waits && e.detail > 0)) b.onClick?.();
      }}
    >
      {b.label}
      {b.more && <span className="sr-only">{b.more}</span>}
      {off && b.reason && <span className="sr-only">, {b.reason}</span>}
    </button>
  );
}
