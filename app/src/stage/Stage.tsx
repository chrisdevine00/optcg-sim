/**
 * The home screen's stage (play/faceoff/), for training: two halves on a slant, a card on its rays in
 * each, and a plate between them. The right half is neutral: it holds a question, not an opponent.
 * What moves is the home's own (faceoff.css, fly.ts); what is only here is in stage.css.
 */
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react';
import type { Card } from '@optcg/cards';
import { CardFace } from '../art/index.ts';
import type { Pic } from '../learn/course.ts';
import { fly, look, settle } from '../play/faceoff/fly.ts';
import { focusLateHeading } from '../shell/RouteFocus.tsx';
import { usePanel } from '../play/faceoff/usePanel.ts';
import '../play/faceoff/faceoff.css';
import './stage.css';

export type Cards = ReadonlyMap<string, Card>;

/** A card, or one of the two pictures the app ships. Decoration: the words beside it say it all. */
export function Picture({
  pic,
  cards,
  load,
  onShown,
}: {
  pic: Pic;
  cards: Cards;
  load?: boolean;
  onShown?: (() => void) | undefined;
}) {
  if (pic === 'back' || pic === 'don') return <span className="tr-pic" data-pic={pic} />;
  const card = cards.get(pic);
  return card ? <CardFace card={card} plates={false} load={load} onShown={onShown} /> : null;
}

/** The card in the middle of its rays. Another card is dealt over the last one (as FaceOff's Spot). */
export function Spot({
  pic,
  cards,
  onShown,
  children,
}: {
  pic: Pic | undefined;
  cards: Cards;
  onShown?: () => void;
  /** On the card: the stamp. */
  children?: ReactNode;
}) {
  const [dealt, setDealt] = useState<{ now?: Pic; last?: Pic; turns: number }>({ turns: 0 });
  if (pic && dealt.now !== pic)
    setDealt(
      dealt.now ? { now: pic, last: dealt.now, turns: dealt.turns + 1 } : { ...dealt, now: pic },
    );
  const face = (p: Pic, last = false) => (
    <span
      key={p}
      className="fo-card"
      data-last={last || undefined}
      data-dealt={(!last && dealt.turns > 0) || undefined}
    >
      <Picture pic={p} cards={cards} onShown={last ? undefined : onShown} />
    </span>
  );
  return (
    <span className="fo-spot" aria-hidden="true">
      <Rays turns={dealt.turns} />
      {dealt.last && face(dealt.last, true)}
      {dealt.now ? face(dealt.now) : <span className="fo-card" />}
      {children}
    </span>
  );
}

const Rays = ({ turns = 0 }: { turns?: number }) => (
  <span className="fo-rays" style={{ '--turns': turns } as CSSProperties}>
    <i />
  </span>
);

/** A stage of the course that is done: its cards, five at most, in a fan. */
export function Fan({ pics, cards }: { pics: readonly Pic[]; cards: Cards }) {
  const five = pics.slice(-5);
  return (
    <span className="fo-spot tr-fan" aria-hidden="true">
      <Rays />
      {five.map((p, i) => (
        <span
          key={p}
          className="fo-card"
          style={{ '--at': i - (five.length - 1) / 2, '--i': i } as CSSProperties}
        >
          <Picture pic={p} cards={cards} />
        </span>
      ))}
    </span>
  );
}

/** What a drill came to, where a card would be. */
export const Score = ({ children, note }: { children: ReactNode; note: ReactNode }) => (
  <span className="fo-spot tr-score">
    <Rays />
    <b data-testid="drill-score">{children}</b>
    {note}
  </span>
);

export function Side({
  seat,
  label,
  spot,
  children,
}: {
  seat: 'mine' | 'theirs';
  label: string;
  spot: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`fo-side ${seat}`} aria-label={label} data-testid={`side-${seat}`}>
      {spot}
      <div className="fo-words">{children}</div>
    </section>
  );
}

/** A name in the display voice: a long one is set smaller, not cut in two. */
export function Name({ children, ask = false }: { children: string; ask?: boolean }) {
  const longest = Math.max(...children.split(/\s+/).map((w) => w.length), 1);
  return (
    <p
      key={children}
      className={ask ? 'fo-name tr-ask' : 'fo-name'}
      data-long={children.length > 16 || undefined}
      style={{ '--len': longest } as CSSProperties}
    >
      {children || ' '}
    </p>
  );
}

/** Done, passed: a drawn check with its word. */
export const Mark = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
  <span className="tr-mark" data-ok={ok || undefined}>
    {ok ? <CheckIcon /> : <CrossIcon />}
    {children}
  </span>
);
export const CheckIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M2.5 8.5l3.6 3.7L13.5 4" />
  </svg>
);
export const CrossIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <circle cx="8" cy="8" r="6.8" />
    <path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" />
  </svg>
);

/** One mark per scene: played, the one to play now, still to come. */
export function Pips({ done, of }: { done: number; of: number }) {
  return (
    <span className="ln-pips" aria-hidden="true">
      {Array.from({ length: of }, (_, i) => (
        <i key={i} data-state={i < done ? 'done' : i === done ? 'now' : 'todo'} />
      ))}
    </span>
  );
}

export const Back = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button type="button" className="fo-back" onClick={onClick}>
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path d="M7.5 2.5L4 6l3.5 3.5" />
    </svg>
    {children}
  </button>
);

/** A few choices side by side, one of them on. */
export function Segments<T extends string>({
  label,
  value,
  onChange,
  items,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  items: readonly { v: T; label: string }[];
}) {
  const name = useId();
  return (
    <div className="fo-seg" role="radiogroup" aria-label={label}>
      {items.map((i) => (
        <label key={i.v}>
          <input
            type="radio"
            className="sr-only"
            name={name}
            value={i.v}
            checked={i.v === value}
            onChange={() => onChange(i.v)}
          />
          <span>{i.label}</span>
        </label>
      ))}
    </div>
  );
}

/** The bottom right corner: a tab whose list opens upward. */
export function Menu({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => {
      if (e.target instanceof Node && !box.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', out);
    document.addEventListener('focusin', out);
    return () => {
      document.removeEventListener('pointerdown', out);
      document.removeEventListener('focusin', out);
    };
  }, [open]);
  return (
    <div
      className="fo-ways"
      ref={box}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        setOpen(false);
        button.current?.focus();
      }}
    >
      {open && <ul id={id}>{children}</ul>}
      <button
        ref={button}
        type="button"
        className="fo-ways-btn fo-tab"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {label}
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 7.5L6 4l3.5 3.5" />
        </svg>
      </button>
    </div>
  );
}

/**
 * The page: its heading (for a screen reader: the stage says the same in pictures), the two halves,
 * and the slanted line where there are two. `panel` is on while the right half is a list.
 */
export function Stage({
  ref,
  title,
  path,
  panel,
  go = false,
  busy = false,
  children,
}: {
  ref?: Ref<HTMLElement>;
  title: string;
  path: string;
  panel?: string | null | undefined;
  /** The plate was pressed: only the two cards and "Go" are left. */
  go?: boolean;
  busy?: boolean;
  children: ReactNode;
}) {
  // This page is fetched after its route, and opened by its address it is announced too. (The end of a
  // lesson moves the focus on to its plate.)
  useEffect(() => {
    focusLateHeading();
    if (document.activeElement === document.body)
      document.getElementById('page-title')?.focus({ preventScroll: true });
  }, []);
  return (
    <main
      ref={ref}
      className="fo tr"
      id="main"
      data-path={path}
      data-panel={panel ?? undefined}
      data-changing={panel ? 'mine' : undefined}
      data-starting={go || undefined}
      aria-busy={busy || undefined}
      aria-labelledby="page-title"
    >
      <h1 id="page-title" className="sr-only" tabIndex={-1}>
        {title}
      </h1>
      <div className="fo-stage" inert={go}>
        <span className="fo-line" aria-hidden="true" />
        {children}
      </div>
    </main>
  );
}

/**
 * The lists of a stage: one entry of the history each (usePanel), the way there and back drawn by
 * fly.ts, the focus on the list's heading and then back on what opened it, and Escape.
 */
export function useStagePanel<P extends string>(onLeave?: (popped: boolean) => void) {
  const page = useRef<HTMLElement>(null);
  const seen = useRef<ReturnType<typeof look>>(null);
  const { panel, open, close } = usePanel<P>((popped) => {
    seen.current = look(page.current);
    if (!(window.history.state as { panel?: string } | null)?.panel) onLeave?.(!!popped);
  });
  useLayoutEffect(() => {
    fly(page.current, seen.current);
    seen.current = null;
  }, [panel]);
  useEffect(() => settle, []);
  /** (By its name: what opened a list may be drawn anew when the list closes.) */
  const opener = useRef<string | null>(null);
  const was = useRef(panel);
  useEffect(() => {
    if (was.current === panel) return;
    was.current = panel;
    const to = panel
      ? document.getElementById('fo-panel-h')
      : page.current?.querySelector<HTMLElement>(`[data-opens="${opener.current}"]`);
    // (The list may still be on its way in: scrolled to there, the page would end at its bottom.)
    to?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [panel]);
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      e.preventDefault();
      close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return {
    page,
    panel,
    close,
    /** For a button: `<button {...opens('lessons')}>`. */
    opens: (p: P) => ({
      'data-opens': p,
      onClick: () => {
        opener.current = p;
        open(p);
      },
    }),
    open,
  };
}
