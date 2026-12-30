/**
 * The guide: what a lesson says, in one place beside or above the mat, and the card being read. It never
 * covers the mat (place.ts), except where a phone's player opens the whole text with "More".
 *
 * Reading a card: tap it and it is here; tap another and that one is. It goes with a second tap, a tap
 * anywhere else on the mat, ✕, Escape, or the next move. The mouse and the keyboard's focus show a card
 * for as long as they are on it. A phone has no room for this: there it is a sheet under the task, as in a
 * game, for a card that is held, or tapped when it has nothing to do.
 */
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from 'react';
import { Icon } from '../art/Icon.tsx';
import type { G } from '../play/game/ui.ts';
import { CardDock, DockBody, isLong, stateOf } from '../play/game/Dock.tsx';
import { useStepSound } from '../sound/index.ts';
import { placeGuide } from './place.ts';
import type { Guide, Placement } from './types.ts';
import './guide.css';

/**
 * Where the guide is. Beside the mat it is a column. Over it, it is a strip with what leads elsewhere in
 * its last row. The smallest phones leave it one line: what a scene came to is opened there by itself.
 */
const Shape = createContext<Placement['shape']>('side');

class Reading {
  card: string | null = null;
  private listeners = new Set<() => void>();
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };
  get = () => this.card;
  read = (h: string | null) => {
    if (h === this.card) return;
    this.card = h;
    this.listeners.forEach((l) => l());
  };
}

/** The guide for `Game`: `words` is what it says, drawn for the room there is. */
export function useGuide(words: (at: Placement) => ReactNode): Guide {
  const [reading] = useState(() => new Reading());
  return {
    place: placeGuide,
    read: reading.read,
    node: (x) => (
      <Frame {...x} reading={reading}>
        {words(x.at)}
      </Frame>
    ),
  };
}

function Frame({
  g,
  at,
  passing,
  reading,
  children,
}: {
  g: G;
  at: Placement;
  passing: string | null;
  reading: Reading;
  children: ReactNode;
}) {
  const kept = useSyncExternalStore(reading.subscribe, reading.get);
  const [, again] = useReducer((n: number) => n + 1, 0);
  const small = at.shape === 'phone' || at.shape === 'line';

  // A move, or another board, puts the card away.
  const moves = g.ctl.session.actionCount;
  useEffect(() => reading.read(null), [reading, moves, g.ctl]);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const t = e.target as Element;
      if (small || !t.closest('.board')) return;
      const h = t.closest<HTMLElement>('.bc[data-handle]')?.dataset.handle ?? null;
      reading.read(h === reading.card ? null : h);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !reading.card || document.querySelector('dialog[open]')) return;
      reading.read(null);
      e.preventDefault();
      e.stopPropagation();
    };
    // (In the capture phase: the board keeps the click of a card to itself.)
    document.addEventListener('click', click, true);
    // (The card that lost the focus is no longer shown.)
    document.addEventListener('focusin', again);
    window.addEventListener('keydown', key, true);
    return () => {
      document.removeEventListener('click', click, true);
      document.removeEventListener('focusin', again);
      window.removeEventListener('keydown', key, true);
    };
  }, [reading, small]);

  const on = (h: string) =>
    !!document.querySelector(`.board [data-handle="${h}"]:is(:hover, :focus)`);
  const faceUp = (h: string | null) => (h && g.cardOf(h)?.card ? h : null);
  const pass = passing && on(passing) ? faceUp(passing) : null;
  const card = pass ?? faceUp(kept);
  const { x, y, w, h } = at.rect;
  const { bar } = g.L.mat!;
  const keys = useKeyboard();
  return (
    <>
      <aside
        className={`guide ${at.shape}${at.rect.h >= 150 ? ' tall' : ''}${card && !small ? ' reading' : ''}${keys ? ' keys' : ''}`}
        aria-label="Lesson guide"
        style={{
          left: x,
          top: y,
          width: w,
          height: h,
          ['--guide-h' as string]: `${h}px`,
          ['--guide-most' as string]: `${bar.y - y - 8}px`,
        }}
      >
        <Shape value={at.shape}>{children}</Shape>
        {card && !small && (
          <CardReader
            g={g}
            handle={card}
            kept={card === kept}
            artW={
              at.shape === 'top'
                ? Math.min(100, Math.floor(((h - 28) * 63) / 88))
                : isLong(g, card)
                  ? 104
                  : 132
            }
            onClose={() => reading.read(null)}
          />
        )}
      </aside>
      {/* A phone: over the cards, under the task. */}
      {small && faceUp(kept) && (
        <CardDock
          g={g}
          handle={kept!}
          pinned
          rect={at.rect}
          section={null}
          corners={false}
          sheet={y + h + 8}
          under={y + h}
          long={isLong(g, kept!)}
          onKeep={() => undefined}
          onClose={() => reading.read(null)}
        />
      )}
    </>
  );
}

/** One card as a game shows it (play/game/Dock.tsx), in the guide's own room. */
function CardReader({
  g,
  handle,
  kept,
  artW,
  onClose,
}: {
  g: G;
  handle: string;
  kept: boolean;
  artW: number;
  onClose: () => void;
}) {
  const card = g.cardOf(handle)!.card!;
  return (
    <div
      className="guide-card"
      data-testid="guide-card"
      data-card={card.id}
      {...(kept
        ? { role: 'dialog', 'aria-label': `Card details: ${card.name}` }
        : { 'aria-hidden': true })}
    >
      <div className="dock-bar">
        <div className="dock-title">
          <h3 className="dock-name">{card.name}</h3>
          <p className="dock-state">{stateOf(g, handle)}</p>
        </div>
        {/* (A mouse press here leaves the focus, and with it the selected card, alone.) */}
        <button
          type="button"
          className="dock-btn dock-close"
          aria-label="Close card details"
          style={kept ? undefined : { visibility: 'hidden' }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={onClose}
        >
          <Icon name="close" size={20} />
        </button>
      </div>
      <div className="dock-scroll" key={handle} tabIndex={kept ? 0 : -1}>
        <div className="dock-in">
          <DockBody g={g} handle={handle} artW={artW} />
        </div>
      </div>
    </div>
  );
}

/** Done. (Phosphor's check, as the app's other icons.) */
export const Tick = () => (
  <svg className="tick" viewBox="0 0 256 256" aria-hidden="true" focusable="false">
    <path d="M232.49 80.49l-128 128a12 12 0 0 1-17 0l-56-56a12 12 0 1 1 17-17L96 183 215.51 63.51a12 12 0 0 1 17 17Z" />
  </svg>
);

/** (Kept from one step to the next, whose board is a new one.) */
let keyboardLast = false;

/** Whether the keyboard was used last, so that its keys are worth naming. */
export function useKeyboard(): boolean {
  const [keys, set] = useState(keyboardLast);
  useEffect(() => {
    const was = (k: boolean) => set((keyboardLast = k));
    const key = (e: KeyboardEvent) => /^(Tab|Arrow|Enter$|.$)/.test(e.key) && was(true);
    const point = () => was(false);
    window.addEventListener('keydown', key, true);
    window.addEventListener('pointerdown', point, true);
    return () => {
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('pointerdown', point, true);
    };
  }, []);
  return keys;
}

/** Moves the focus to the words as a step starts, and to the way on as it ends. */
export function useStepFocus(
  text: RefObject<HTMLElement | null>,
  next: RefObject<HTMLElement | null>,
  step: string,
  done: boolean,
) {
  useEffect(() => {
    const t = setTimeout(() => text.current?.focus({ preventScroll: true }), 150);
    return () => clearTimeout(t);
  }, [text, step]);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => next.current?.focus({ preventScroll: true }), 80);
    return () => clearTimeout(t);
  }, [next, done, step]);
}

/** Not that. */
const Cross = () => (
  <svg className="tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8" />
    </g>
  </svg>
);
const Bulb = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      d="M9 17.5h6M10 21h4M8.6 14.6a6 6 0 1 1 6.8 0c-.5.4-.9 1-.9 1.6v1.3h-5v-1.3c0-.6-.4-1.2-.9-1.6z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** What it came to. */
export interface Verdict {
  ok: boolean;
  /** "Nice!", "Not yet". */
  word: string;
  /** The battle that decided it: yours, theirs. */
  duel?: { mine: number; theirs: number } | null;
  line: ReactNode;
  /** Its line's test id. */
  id: string;
}

export interface Way {
  label: string;
  onClick: () => void;
  testId?: string;
}

/**
 * One step of a lesson: what to do, then what came of it, and the way on. The aim is the largest thing
 * there is, and the verdict takes its place. What a player may want to know besides is behind "Look
 * closer"; `told` keeps it in sight beside the mat, for the pages that explain as they go.
 */
export function Step({
  label,
  title,
  titleId,
  titleTestId,
  textId,
  textRef,
  pips,
  fact,
  more,
  told = false,
  prompt,
  notice,
  noticeId,
  verdict,
  hint,
  tip,
  tipId,
  next,
  ways = [],
  leave,
  attrs,
}: {
  label: string;
  title: string;
  titleId: string;
  titleTestId?: string;
  textId: string;
  textRef: RefObject<HTMLDivElement | null>;
  /** The steps, and the one in hand. */
  pips: { n: number; at: number; done: boolean };
  /** What the board does not show. */
  fact?: ReactNode;
  more?: ReactNode;
  told?: boolean;
  prompt: ReactNode;
  /** Not that: what comes first. */
  notice?: string | null;
  noticeId?: string;
  verdict?: Verdict | null | undefined;
  hint?: Way | null | undefined;
  /** The hint, asked for: it is where its button was. */
  tip?: ReactNode;
  tipId?: string;
  /** The one yellow button. */
  next?: ReactNode;
  ways?: readonly Way[];
  leave: Way;
  attrs: Record<string, string | number | undefined>;
}) {
  const shape = useContext(Shape);
  const beside = shape === 'side';
  // Opened for one step: the next is folded again.
  const byItself = shape === 'line' && !!verdict;
  const place = `${title}|${pips.at}|${verdict ? verdict.word : ''}|${byItself}`;
  const [set, setSet] = useState<{ place: string; open: boolean } | null>(null);
  const open = set?.place === place ? set.open : byItself;
  const shown = open || (told && beside);
  useStepSound(pips.at, pips.done, verdict && !verdict.ok ? place : (notice ?? null));
  const closer = (more || shape === 'line') && !(told && beside) && (
    <button
      type="button"
      className="g-open"
      aria-expanded={open}
      onClick={() => setSet({ place, open: !open })}
    >
      {open ? 'Close' : 'Look closer'}
    </button>
  );
  return (
    <section
      className={`g-step${open ? ' open' : ''}${verdict ? (verdict.ok ? ' good' : ' not-yet') : ''}`}
      aria-label={label}
      {...attrs}
    >
      <Pips {...pips} />
      <div
        id={textId}
        className="g-text"
        ref={textRef}
        tabIndex={-1}
        role="group"
        aria-labelledby={titleId}
      >
        <h2 id={titleId} className={shown ? 'g-title' : 'sr-only'} data-testid={titleTestId}>
          {title}
        </h2>
        {verdict ? (
          <div className="g-verdict" key={place}>
            <p className="g-word">
              {verdict.ok ? <Tick /> : <Cross />}
              {verdict.word}
            </p>
            {verdict.duel && <Numbers {...verdict.duel} />}
            <div className="g-line" data-testid={verdict.id}>
              {verdict.line}
            </div>
          </div>
        ) : (
          <div className="g-prompt">{prompt}</div>
        )}
        {!verdict && fact && <p className="g-fact">{fact}</p>}
        {!verdict && notice && (
          <p className="g-notice" data-testid={noticeId}>
            {notice}
          </p>
        )}
        {!verdict && tip && (
          <p className="g-tip" data-testid={tipId}>
            <Bulb />
            <span>{tip}</span>
          </p>
        )}
        {shown && more && <div className="g-more">{more}</div>}
      </div>
      <div className="g-actions">
        {next}
        {hint && (
          <button
            type="button"
            className="btn g-hint"
            data-testid={hint.testId}
            onClick={hint.onClick}
          >
            {hint.label}
          </button>
        )}
        {beside && closer}
      </div>
      <div className="g-foot">
        {!beside && closer}
        {[...ways, leave].map((w) => (
          <button key={w.label} type="button" data-testid={w.testId} onClick={w.onClick}>
            {w.label}
          </button>
        ))}
      </div>
    </section>
  );
}

/** The steps as short bars: green done, white the one in hand. Ten or more are a count on a phone. */
export const Pips = ({ n, at, done = false }: { n: number; at: number; done?: boolean }) => (
  <ol
    className={n >= 10 ? 'g-pips many' : 'g-pips'}
    data-count={`${at + 1} of ${n}`}
    aria-hidden="true"
  >
    {Array.from({ length: n }, (_, i) => (
      <li key={i} data-state={i < at || (i === at && done) ? 'done' : i === at ? 'now' : 'todo'} />
    ))}
  </ol>
);

/** "5000 < 7000": yours, then theirs. */
const Numbers = ({ mine, theirs }: { mine: number; theirs: number }) => (
  <p className="g-duel" data-testid="duel">
    <b className="mine">{mine}</b>
    <span aria-hidden="true">{mine > theirs ? '>' : mine < theirs ? '<' : '='}</span>
    <span className="sr-only"> against </span>
    <b className="theirs">{theirs}</b>
  </p>
);
