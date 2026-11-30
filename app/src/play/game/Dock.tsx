/**
 * The hover preview and the card detail view (board.md §3.12, M11).
 *
 * Unpinned, it is the hover or focus preview: the card bigger, its live values and its text, docked
 * out of the way. Pinned, it is the **detail view** (Details on a card's action bar, I, or a click
 * on a card that cannot act): a centred overlay with the scan at reading size and, beside it, the
 * card in our own type: live values with their reason, where the card is and its text. The card's
 * actions are on its action bar, not here (board.md PD-9). It takes focus; Escape, the close button or a click outside closes it and returns
 * focus to the card.
 */
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { automation } from '@optcg/cards';
import { CardFace } from '../../art/index.ts';
import { SCRIPTED } from '../../cards/scripts.ts';
import type { Rect } from '../board/layout.ts';
import { num } from './text.ts';
import type { G } from './ui.ts';

export interface DockState {
  handle: string | null;
  pinned: boolean;
  how: 'hover' | 'focus';
}

function rich(text: string) {
  return text.split('\n').map((line, i) => (
    <p key={i}>
      {line.split(/(\[[^\]]+\])/).map((part, j) =>
        /^\[[^\]]+\]$/.test(part) ? (
          <b key={j} className="tword">
            {part}
          </b>
        ) : (
          part
        ),
      )}
    </p>
  ));
}

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function CardDock({
  g,
  handle,
  pinned,
  rect,
  onClose,
  children,
  moved,
  onMove,
  onReset,
}: {
  g: G;
  handle: string;
  pinned: boolean;
  /** Where the hover preview docks; the detail view centres itself over the board. */
  rect: Rect;
  onClose: () => void;
  /** The card's actions, shown in the detail view. */
  children?: ReactNode;
  /** The preview was dragged to a place of the player's own (owner, 2026-11-30). */
  moved?: boolean;
  /** Drag of the preview's bar: its new top-left; `done` on release (then it is remembered). */
  onMove?: (x: number, y: number, done: boolean) => void;
  /** Put the preview back in its default place. */
  onReset?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const c = g.cardOf(handle);
  // The detail view can be dragged by its header; it re-centres for the next card.
  const [off, setOff] = useState<{ handle: string; x: number; y: number } | null>(null);
  const offset = off && off.handle === handle ? off : { x: 0, y: 0 };
  /** Pointer drag of a bar: `to` gets the pointer's movement since the press. */
  const dragBar =
    (to: (dx: number, dy: number, done: boolean) => void) =>
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest('button, .dock-btn')) return;
      e.preventDefault();
      const x0 = e.clientX;
      const y0 = e.clientY;
      const move = (m: PointerEvent) => to(m.clientX - x0, m.clientY - y0, false);
      const up = (m: PointerEvent) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        to(m.clientX - x0, m.clientY - y0, true);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    };
  useEffect(() => {
    if (!pinned) return;
    // The first action if the card has one (as the action menu always did), else the close button.
    const first = ref.current?.querySelector<HTMLElement>(
      '[role="menuitem"]:not([aria-disabled="true"])',
    );
    (first ?? ref.current?.querySelector<HTMLElement>('.dock-close'))?.focus();
  }, [pinned, handle]);
  // Escape closes the view wherever focus is (a click on the scan leaves it on the page).
  useEffect(() => {
    if (!pinned) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || ref.current?.contains(e.target as Node)) return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  });
  // The scan grows out of the card that was opened; the panel follows (instant under reduced motion).
  useLayoutEffect(() => {
    if (!pinned || reduced()) return;
    const el = ref.current;
    const from = document.querySelector<HTMLElement>(`[data-handle="${handle}"]`);
    const scan = el?.querySelector<HTMLElement>('.dock-art');
    if (!el || !from || !scan || !scan.animate) return;
    const a = from.getBoundingClientRect();
    const b = scan.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const k = a.height / b.height;
    const tx = a.x + a.width / 2 - (b.x + b.width / 2);
    const ty = a.y + a.height / 2 - (b.y + b.height / 2);
    const ease = 'cubic-bezier(0, 0, 0, 1)';
    scan.animate(
      [
        { transform: `translate(${tx}px, ${ty}px) scale(${k})`, opacity: 0.6 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 200, easing: ease },
    );
    el.querySelector<HTMLElement>('.dock-side')?.animate(
      [
        { opacity: 0, transform: 'translateX(-12px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 160, delay: 60, easing: ease, fill: 'backwards' },
    );
  }, [pinned, handle]);
  if (!c?.card) return null;
  const card = c.card;
  const auto = automation(card, SCRIPTED);
  const live = c.power;
  const liveP = c.power;
  const base = card.power;
  const ownersTurn = g.view.turn.activePlayer === c.owner;
  const vc = Object.values(g.view.zones[c.owner])
    .flat()
    .find((x) => x.handle === handle);
  const don = vc?.don ?? 0;
  const breakdown =
    live !== null && base !== null && live !== base
      ? `${num(live)} = ${num(base)} base${don && ownersTurn ? ` + ${don * 1000} DON!!` : ''}${live - base - (ownersTurn ? don * 1000 : 0) ? ` ${live - base - (ownersTurn ? don * 1000 : 0) > 0 ? '+' : '−'} ${Math.abs(live - base - (ownersTurn ? don * 1000 : 0))} effects` : ''}`
      : null;
  const cost =
    card.cost === null
      ? null
      : vc?.cost !== undefined && vc.cost !== null && vc.cost !== card.cost
        ? { live: Math.max(0, vc.cost), printed: card.cost }
        : { live: card.cost, printed: card.cost };
  const stats = (
    <dl className="stats">
      {cost && (
        <>
          <dt>Cost</dt>
          <dd>
            {cost.live !== cost.printed ? `${cost.live} (printed ${cost.printed})` : cost.live}
          </dd>
        </>
      )}
      {base !== null && (
        <>
          <dt>Power</dt>
          <dd>{breakdown ?? num(base)}</dd>
        </>
      )}
      {card.counter !== null && (
        <>
          <dt>Counter</dt>
          <dd>+{card.counter}</dd>
        </>
      )}
      {card.life !== null && (
        <>
          <dt>Life</dt>
          <dd>{card.life}</dd>
        </>
      )}
      {don > 0 && (
        <>
          <dt>DON!!</dt>
          <dd>
            {don} given{ownersTurn ? '' : ' (no power on the opponent’s turn)'}
          </dd>
        </>
      )}
    </dl>
  );
  const text = (
    <div id="dock-text-body">
      {auto === 'not-automated' && <span className="chip warning">Effect not automated</span>}
      {card.effectText ? rich(card.effectText) : <p className="subtle">No effect text.</p>}
      {card.triggerText && (
        <p>
          <b className="tword">[Trigger]</b> {card.triggerText}
        </p>
      )}
      {auto === 'not-automated' && pinned && (
        <p className="subtle">
          This card&apos;s effect is not automated yet: it plays for its power, cost, Counter and
          verified keywords, and its effect does not happen.
        </p>
      )}
    </div>
  );
  const face = (w: number) => (
    <div
      className="dock-art"
      style={{
        ['--card-w' as string]: `${w}px`,
        ['--card-h' as string]: `${Math.round((w * 88) / 63)}px`,
      }}
    >
      {/* The bare scan (or the chosen face): its values are listed beside it, never on it. */}
      <CardFace card={card} plates={false} />
    </div>
  );

  if (pinned) {
    // Centred over the board; the rail stays visible. The scan is as tall as the window allows, up to
    // its native 838 px, and narrower only where the board is (tablets).
    const { boardW, H } = g.L;
    const roomy = g.L.density === 'roomy';
    const side = Math.min(roomy ? 420 : 320, Math.round(boardW * 0.42));
    let sw = Math.round((Math.min(838, H - (roomy ? 120 : 64)) * 63) / 88);
    sw = Math.max(160, Math.min(sw, boardW - 32 - 24 - side));
    const sh = Math.round((sw * 88) / 63);
    const where =
      c.zone === 'hand'
        ? c.owner === g.me
          ? 'In your hand'
          : 'In the opponent’s hand'
        : c.zone === 'trash'
          ? 'In the trash'
          : c.zone === 'life'
            ? 'In Life, face up'
            : `${c.owner === g.me ? 'On your field' : 'On the opponent’s field'}${vc ? ` · ${vc.rested ? 'rested' : 'active'}` : ''}`;
    const live = live0(cost, base, liveP);
    return (
      <>
        <div
          className="detail-scrim"
          // It covers the whole window, so nothing behind the view can be pressed while it is open; only
          // the board is darkened, so the log and the decision stay readable.
          style={{
            width: g.L.W,
            height: H,
            background: `linear-gradient(to right, rgb(5 7 10 / 0.8) ${boardW}px, transparent ${boardW}px)`,
          }}
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          ref={ref}
          className="dock pinned detail"
          style={{
            left: Math.max(
              8 - (sw + 24 + side) / 2,
              Math.min(Math.round((boardW - (sw + 24 + side)) / 2) + offset.x, g.L.W - 80),
            ),
            top: Math.max(0, Math.min(Math.round((H - sh) / 2) + offset.y, H - 48)),
            width: sw + 24 + side,
            height: sh,
          }}
          role="dialog"
          aria-modal="true"
          tabIndex={-1}
          aria-label={`Card details: ${card.name}`}
          // A press on the scan or the text keeps focus in the dialog, so its keys keep working.
          onMouseDown={(e) => {
            if (!(e.target as HTMLElement).closest('button, [tabindex="0"]')) {
              e.preventDefault();
              ref.current?.focus();
            }
          }}
          // The card's text is the dialog's description, so it is read on open (M3 pass F7).
          aria-describedby="dock-text-body"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            } else if (e.key === 'Tab') {
              // Focus stays inside the dialog.
              const els = [
                ...(ref.current?.querySelectorAll<HTMLElement>(
                  'button:not([aria-disabled="true"]), [tabindex="0"]',
                ) ?? []),
              ];
              const i = els.indexOf(document.activeElement as HTMLElement);
              e.preventDefault();
              const next = i < 0 ? (e.shiftKey ? els.length - 1 : 0) : i + (e.shiftKey ? -1 : 1);
              els[(next + els.length) % els.length]?.focus();
            }
          }}
        >
          {face(sw)}
          <div className="dock-side" style={{ width: side }}>
            <div
              className="dock-head movable"
              title="Drag to move"
              onPointerDown={(e) => {
                const from = { ...offset };
                dragBar((dx, dy) => setOff({ handle, x: from.x + dx, y: from.y + dy }))(e);
              }}
            >
              <div>
                <h2>{card.name}</h2>
                <p className="subtle">
                  {card.id} · {card.category} · {card.colors.join(' / ')}
                  {card.types.length > 0 ? ` · ${card.types.join(' / ')}` : ''}
                </p>
              </div>
              <button
                type="button"
                className="iconbtn dock-close"
                aria-label="Close (Escape)"
                onClick={onClose}
              >
                ✕
              </button>
            </div>
            <div className="detail-tiles">
              {cost && (
                <div className={`dtile ${live.cost ? 'live' : ''}`}>
                  <span>Cost</span>
                  <b>{cost.live}</b>
                </div>
              )}
              {base !== null && (
                <div className={`dtile ${live.power ? 'live' : ''}`}>
                  <span>Power</span>
                  <b>{num(liveP ?? base)}</b>
                </div>
              )}
              {card.counter !== null && (
                <div className="dtile">
                  <span>Counter</span>
                  <b>+{card.counter}</b>
                </div>
              )}
              {card.life !== null && (
                <div className="dtile">
                  <span>Life</span>
                  <b>{card.life}</b>
                </div>
              )}
            </div>
            {/* Why a value differs from the print, in words. */}
            {(breakdown || live.cost) && (
              <p className="detail-why">
                {breakdown}
                {breakdown && live.cost ? ' · ' : ''}
                {live.cost && cost ? `Cost ${cost.live} (printed ${cost.printed})` : ''}
              </p>
            )}
            <p className="detail-where subtle">
              {where}
              {don > 0
                ? ` · ${don} DON!! given${ownersTurn ? '' : ' (no power on the opponent’s turn)'}`
                : ''}
            </p>
            <div className="dock-text" id="dock-text" tabIndex={0} aria-label="Card text">
              {text}
            </div>
            {children && <div className="detail-acts">{children}</div>}
          </div>
        </div>
      </>
    );
  }

  // The art keeps 63:88 at every dock size (board.md §3.12, review M3-29).
  // Half the dock's width: 240 px in the 480 px dock at 1920 (board.md §3.12), 200 at 1280.
  const artW = Math.max(140, Math.min(240, Math.round(rect.w / 2)));
  return (
    <div
      ref={ref}
      className="dock"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
      // Chrome makes a scrolling box with nothing focusable inside a Tab stop of its own. When the
      // card text overflows (wider fonts on Linux), the hover preview became one: an aria-hidden Tab
      // stop the audit found "fully hidden" (2026-11-28, drill-don on CI). -1 keeps it out of the order.
      tabIndex={-1}
      // The hover preview is never a Tab stop (M3-30): it holds nothing focusable, and (pointer-events: none)
      // it never takes a click from what is under it. Game.tsx keeps it open while the pointer is inside its
      // box (WCAG 1.4.13 hoverable, M10 W5-1).
      aria-hidden={true}
    >
      {/* Pointer-only controls (the preview is aria-hidden; Escape closes it from the keyboard):
          drag the bar to move the preview, ↺ puts it back, ✕ closes it. */}
      {onMove && (
        <div
          className="dock-bar"
          // A press here never moves keyboard focus: focus returning to the card would reopen the
          // preview that ✕ just closed.
          onMouseDown={(e) => e.preventDefault()}
          title="Drag to move"
          onPointerDown={dragBar((dx, dy, done) => onMove(rect.x + dx, rect.y + dy, done))}
        >
          <span className="dock-grip">⠿ Drag to move</span>
          {/* Spans, not buttons: the preview must hold nothing focusable (M3-30). */}
          {moved && onReset && (
            <span className="dock-btn" title="Put back" onClick={onReset}>
              ↺
            </span>
          )}
          <span className="dock-btn dock-x" title="Close" onClick={onClose}>
            ✕
          </span>
        </div>
      )}
      <div className="dock-body">
        {face(artW)}
        <div className="dock-info">
          <h2 className="dock-name">{card.name}</h2>
          <p className="subtle">
            {card.id} · {card.category} · {card.colors.join(' / ')}
          </p>
          {card.types.length > 0 && <p className="subtle">{card.types.join(' / ')}</p>}
          {stats}
        </div>
      </div>
      <div className="dock-text" id="dock-text">
        {text}
      </div>
    </div>
  );
}

function live0(
  cost: { live: number; printed: number } | null,
  base: number | null,
  liveP: number | null,
) {
  return {
    cost: !!cost && cost.live !== cost.printed,
    power: base !== null && liveP !== null && liveP !== base,
  };
}
