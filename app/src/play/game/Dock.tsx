/**
 * The card preview (board.md §3.12; one view since 2026-11-30, owner).
 *
 * On hover or focus it is a passing preview: the card bigger, its live values and its text, docked
 * out of the way, hidden from assistive technology and holding nothing focusable. Once the card is
 * clicked (or I, or Details on its action bar) the same preview **stays**: it is then a non-modal
 * dialog named for the card, with a real close button, and the board under it keeps working. The
 * centred detail view that a click used to open is gone: it showed the same things, bigger.
 *
 * The card's moves are listed here too (owner, 2026-12-05; until then they were on its action bar
 * only, board.md PD-9): the same list the bar shows (`moves.ts`). In a passing preview they are
 * words, since it takes no pointer; in one that stays they are buttons.
 */
import {
  useEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { automation } from '@optcg/cards';
import { CardFace } from '../../art/index.ts';
import { SCRIPTED } from '../../cards/scripts.ts';
import type { Rect } from '../board/layout.ts';
import type { CardMove } from './moves.ts';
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

export function CardDock({
  g,
  handle,
  pinned,
  rect,
  onClose,
  moved,
  onMove,
  onReset,
  wantFocus = false,
  onFocused,
  moves = [],
}: {
  /** What the player can do with the card now (moves.ts); empty when nothing. */
  moves?: CardMove[];
  g: G;
  handle: string;
  /** The preview stays (the card was clicked): it can be read, focused and closed. */
  pinned: boolean;
  /** Where the preview docks. */
  rect: Rect;
  onClose: () => void;
  /** The preview was dragged to a place of the player's own (owner, 2026-11-30). */
  moved?: boolean;
  /** Drag of the preview's bar: its new top-left; `done` on release (then it is remembered). */
  onMove?: (x: number, y: number, done: boolean) => void;
  /** Put the preview back in its default place. */
  onReset?: () => void;
  /** The keyboard asked for the preview (I, Enter on a card): focus moves into it, once. */
  wantFocus?: boolean;
  onFocused?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const c = g.cardOf(handle);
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
  // A keyboard request moves focus to the close button, so the dialog's name and the card text
  // are read; a click never moves focus (the action bar or the card keeps it).
  useEffect(() => {
    if (!pinned || !wantFocus) return;
    ref.current?.querySelector<HTMLElement>('.dock-close')?.focus();
    onFocused?.();
  });
  if (!c?.card) return null;
  const card = c.card;
  const auto = automation(card, SCRIPTED);
  const live = c.power;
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
      // The kept preview's card tilts toward the pointer and its foil follows it (styles/fx.css;
      // decoration only, and only where the `fx` class allows it).
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - box.x) / box.width;
        const py = (e.clientY - box.y) / box.height;
        const el = ref.current;
        if (!el) return;
        el.dataset.tilt = '';
        el.style.setProperty('--tilt-y', `${((px - 0.5) * 16).toFixed(1)}deg`);
        el.style.setProperty('--tilt-x', `${((0.5 - py) * 12).toFixed(1)}deg`);
        el.style.setProperty('--foil-x', `${Math.round((1 - px) * 100)}%`);
        el.style.setProperty('--foil-y', `${Math.round(py * 100)}%`);
      }}
      onPointerLeave={() => {
        const el = ref.current;
        if (!el) return;
        delete el.dataset.tilt;
        for (const v of ['--tilt-x', '--tilt-y', '--foil-x', '--foil-y'])
          el.style.removeProperty(v);
      }}
      style={{
        ['--card-w' as string]: `${w}px`,
        ['--card-h' as string]: `${Math.round((w * 88) / 63)}px`,
      }}
    >
      {/* The bare scan (or the chosen face): its values are listed beside it, never on it. */}
      <CardFace card={card} plates={false} />
    </div>
  );

  const where =
    c.zone === 'hand'
      ? c.owner === g.me
        ? 'In your hand'
        : 'In the opponent’s hand'
      : c.zone === 'trash'
        ? 'In the trash'
        : c.zone === 'life'
          ? 'In Life, face up'
          : c.zone === 'looking'
            ? 'A card you are looking at'
            : `${c.owner === g.me ? 'On your field' : 'On the opponent’s field'}${vc ? ` · ${vc.rested ? 'rested' : 'active'}` : ''}`;

  // The art keeps 63:88 at every dock size (board.md §3.12, review M3-29).
  // Half the dock's width: 240 px in the 480 px dock at 1920 (board.md §3.12), 200 at 1280.
  const artW = Math.max(140, Math.min(240, Math.round(rect.w / 2)));
  return (
    <div
      ref={ref}
      className={`dock ${pinned ? 'pinned' : ''}`}
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
      // Chrome makes a scrolling box with nothing focusable inside a Tab stop of its own. When the
      // card text overflows (wider fonts on Linux), the hover preview became one: an aria-hidden Tab
      // stop the audit found "fully hidden" (2026-11-28, drill-don on CI). -1 keeps it out of the order.
      tabIndex={-1}
      // Passing (hover, focus): never a Tab stop (M3-30), nothing focusable inside, and
      // (pointer-events: none) it never takes a click from what is under it; Game.tsx keeps it open
      // while the pointer is inside its box (WCAG 1.4.13 hoverable, M10 W5-1). Kept (the card was
      // clicked): a non-modal dialog; the card's text is its description, so it is read on open.
      {...(pinned
        ? {
            role: 'dialog',
            'aria-label': `Card details: ${card.name}`,
            'aria-describedby': 'dock-text-body',
            onKeyDown: (e: ReactKeyboardEvent) => {
              if (e.key !== 'Escape') return;
              e.preventDefault();
              e.stopPropagation();
              onClose();
            },
          }
        : { 'aria-hidden': true })}
    >
      {/* Drag the bar to move the preview (a pointer convenience: it also has a default place),
          ↺ puts it back, ✕ closes it. */}
      {onMove && (
        <div
          className="dock-bar"
          // A press here never moves keyboard focus: focus returning to the card would reopen the
          // preview that ✕ just closed, and the action bar keeps its focus.
          onMouseDown={(e) => e.preventDefault()}
          title="Drag to move"
          onPointerDown={dragBar((dx, dy, done) => onMove(rect.x + dx, rect.y + dy, done))}
        >
          <span className="dock-grip">⠿ Drag to move</span>
          {/* Passing: spans, not buttons (the hover preview holds nothing focusable, M3-30). */}
          {moved &&
            onReset &&
            (pinned ? (
              <button
                type="button"
                className="dock-btn"
                aria-label="Put the preview back"
                title="Put back"
                onClick={onReset}
              >
                ↺
              </button>
            ) : (
              <span className="dock-btn" title="Put back" onClick={onReset}>
                ↺
              </span>
            ))}
          {pinned ? (
            <button
              type="button"
              className="dock-btn dock-x dock-close"
              aria-label="Close (Escape)"
              title="Close"
              onClick={onClose}
            >
              ✕
            </button>
          ) : (
            <span className="dock-btn dock-x" title="Close" onClick={onClose}>
              ✕
            </span>
          )}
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
          {pinned && <p className="subtle dock-where">{where}</p>}
          {moves.length > 0 && (
            <div
              className="dock-moves"
              data-testid="dock-moves"
              {...(pinned ? { role: 'group', 'aria-label': 'What you can do with this card' } : {})}
            >
              <span className="dock-moves-h">You can</span>
              {moves.map((m) =>
                pinned && m.run ? (
                  <button
                    key={m.label}
                    type="button"
                    className="btn small dock-move"
                    onClick={() => m.run?.()}
                  >
                    {m.label}
                  </button>
                ) : (
                  <span key={m.label} className="dock-move" data-off={m.disabled ? '' : undefined}>
                    {m.label}
                    {m.disabled ? `: ${m.disabled}` : ''}
                  </span>
                ),
              )}
            </div>
          )}
        </div>
      </div>
      <div
        className="dock-text"
        id="dock-text"
        {...(pinned ? { tabIndex: 0, role: 'group', 'aria-label': 'Card text' } : {})}
      >
        {text}
      </div>
    </div>
  );
}
