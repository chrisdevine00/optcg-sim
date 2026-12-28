/**
 * The guide: what a lesson says, in one place beside or above the mat, and the card being read. It never
 * covers the mat (place.ts), except where a phone's player opens the whole text with "More".
 *
 * Reading a card: tap it and it is here; tap another and that one is. It goes with a second tap, a tap
 * anywhere else on the mat, ✕, Escape, or the next move. The mouse and the keyboard's focus show a card
 * for as long as they are on it. A phone has no room for this: there a card is held, as in a game.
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
import { CardFace } from '../art/index.ts';
import { Icon } from '../art/Icon.tsx';
import { num } from '../play/game/text.ts';
import type { G } from '../play/game/ui.ts';
import { CardWords } from '../play/mat/cardWords.tsx';
import { useStepSound } from '../sound/index.ts';
import { placeGuide } from './place.ts';
import type { Guide, Placement } from './types.ts';
import './guide.css';

/** The smallest phones leave the guide one line: what a scene came to is opened there by itself. */
const OneLine = createContext(false);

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

  // A move, or another board, puts the card away.
  const moves = g.ctl.session.actionCount;
  useEffect(() => reading.read(null), [reading, moves, g.ctl]);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const t = e.target as Element;
      if (!t.closest('.board')) return;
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
  }, [reading]);

  const on = (h: string) =>
    !!document.querySelector(`.board [data-handle="${h}"]:is(:hover, :focus)`);
  const faceUp = (h: string | null) => (h && g.cardOf(h)?.card ? h : null);
  const pass = passing && on(passing) ? faceUp(passing) : null;
  const card = pass ?? faceUp(kept);
  const small = at.shape === 'phone' || at.shape === 'line';
  const { x, y, w, h } = at.rect;
  const { page, bar } = g.L.mat!;
  const keys = useKeyboard();
  return (
    <aside
      className={`guide ${at.shape}${at.rect.h >= 150 ? ' tall' : ''}${card && !small ? ' reading' : ''}${keys ? ' keys' : ''}`}
      aria-label="Lesson guide"
      style={{
        left: x,
        top: y,
        width: w,
        height: h,
        ['--guide-most' as string]: `${bar.y - y - 8}px`,
        ['--mat-x' as string]: `${page.x + page.w / 2}px`,
        ['--mat-y' as string]: `${bar.y + bar.h / 2}px`,
      }}
    >
      <OneLine value={at.shape === 'line'}>{children}</OneLine>
      {card && !small && (
        <CardReader g={g} handle={card} kept={card === kept} onClose={() => reading.read(null)} />
      )}
    </aside>
  );
}

/** One card with its live numbers and its words. */
function CardReader({
  g,
  handle,
  kept,
  onClose,
}: {
  g: G;
  handle: string;
  kept: boolean;
  onClose: () => void;
}) {
  const c = g.cardOf(handle)!;
  const card = c.card!;
  const now = Object.values(g.view.zones[c.owner])
    .flat()
    .find((v) => v.handle === handle);
  const don = now?.don ?? 0;
  const facts = [
    card.cost !== null && `Cost ${now?.cost ?? card.cost}`,
    c.power !== null &&
      `Power ${num(c.power)}${card.power !== null && c.power !== card.power ? ` (printed ${num(card.power)})` : ''}`,
    card.counter !== null && `Counter +${num(card.counter)}`,
    card.life !== null && `Life ${card.life}`,
    don > 0 && `${don} DON!! on it`,
    now?.rested && 'Rested',
  ].filter(Boolean);
  return (
    <div
      className="guide-card"
      data-testid="guide-card"
      data-card={card.id}
      {...(kept
        ? { role: 'dialog', 'aria-label': `Card details: ${card.name}` }
        : { 'aria-hidden': true })}
    >
      <div className="guide-card-art">
        <CardFace card={card} plates={false} />
      </div>
      <div className="guide-card-facts">
        <h3>{card.name}</h3>
        <p>{facts.join(' · ')}</p>
      </div>
      {/* (A mouse press here leaves the focus, and with it the selected card, alone.) */}
      <button
        type="button"
        className="iconbtn guide-card-x"
        aria-label="Close card details"
        style={kept ? undefined : { visibility: 'hidden' }}
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClose}
      >
        <Icon name="close" size={18} />
      </button>
      <div className="guide-card-words">
        {card.effectText ? (
          card.effectText.split('\n').map((t, i) => (
            <p key={i}>
              <CardWords text={t} />
            </p>
          ))
        ) : (
          <p className="subtle">No effect.</p>
        )}
        {card.triggerText && (
          <p>
            <CardWords text={`[Trigger] ${card.triggerText}`} />
          </p>
        )}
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

/**
 * One step of a lesson: where you are, what to do, what came of it, and the way on. `more` is what a
 * phone keeps behind its "More" button.
 */
export function Step({
  label,
  title,
  titleId,
  textId,
  textRef,
  pips,
  more,
  prompt,
  notice,
  noticeId,
  good,
  goodId,
  extra,
  after,
  actions,
  next,
  leave,
  burst,
  attrs,
}: {
  label: string;
  title: string;
  titleId: string;
  textId: string;
  textRef: RefObject<HTMLDivElement | null>;
  /** The steps, and the one in hand. */
  pips: { n: number; at: number; done: boolean };
  more?: ReactNode;
  prompt: ReactNode;
  /** Not that: what comes first, or what it cost. */
  notice?: string | null;
  noticeId?: string;
  /** It is done. */
  good?: ReactNode;
  goodId?: string;
  extra?: ReactNode;
  /** Under the text, for who wants it. */
  after?: ReactNode;
  actions?: ReactNode;
  next?: ReactNode;
  leave: { label: string; onClick: () => void };
  /** A big word over the mat as it is done: decoration. */
  burst?: string | null;
  attrs: Record<string, string | number | undefined>;
}) {
  // Opened for one step: the next is folded again.
  const key = `${title}|${pips.at}|${pips.done}`;
  const byItself = useContext(OneLine) && !!next;
  const [set, setSet] = useState<{ key: string; open: boolean } | null>(null);
  const place = `${key}|${byItself}`;
  const open = set?.key === place ? set.open : byItself;
  useStepSound(pips.at, pips.done, notice ?? null);
  return (
    <section
      className={`g-step${open ? ' open' : ''}${good ? ' good' : notice ? ' not-yet' : ''}`}
      aria-label={label}
      {...attrs}
    >
      <ol className="g-pips" aria-hidden="true">
        {Array.from({ length: pips.n }, (_, i) => (
          <li
            key={i}
            data-state={
              i < pips.at || (i === pips.at && pips.done) ? 'done' : i === pips.at ? 'now' : 'todo'
            }
          />
        ))}
      </ol>
      {burst && (
        <div className="g-burst" aria-hidden="true" key={key}>
          {/* (Drawn by the stylesheet: not page text.) */}
          <span data-t={burst} />
        </div>
      )}
      <div
        id={textId}
        className="g-text"
        ref={textRef}
        tabIndex={-1}
        role="group"
        aria-labelledby={titleId}
      >
        <h2 id={titleId} className="g-title">
          {title}
        </h2>
        {!good && more && <div className="g-more">{more}</div>}
        {good ? (
          <div className="g-good" data-testid={goodId}>
            <Tick />
            <p>{good}</p>
          </div>
        ) : (
          <div className="g-prompt">{prompt}</div>
        )}
        {!good && notice && (
          <p className="g-notice" data-testid={noticeId}>
            {notice}
          </p>
        )}
        {extra}
        {after && <div className="g-after">{after}</div>}
      </div>
      <div className="g-actions">
        {next}
        {actions}
        <button
          type="button"
          className="btn small g-open"
          aria-expanded={open}
          onClick={() => setSet({ key: place, open: !open })}
        >
          {open ? 'Close' : 'More'}
        </button>
        <button type="button" className="btn small g-leave" onClick={leave.onClick}>
          {leave.label}
        </button>
      </div>
    </section>
  );
}
