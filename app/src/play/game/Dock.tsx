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
 *
 * Both can be made bigger by their corners (owner, 2026-12-27 and 28; dockSize.ts): a passing one stays
 * from then on. One that stays has a button for it too. All of a card's text scrolls as one: with the
 * mouse on the card or on its preview the wheel scrolls it (dockPointer.ts), and an arrow at the foot
 * says that there is more.
 */
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from 'react';
import { automation } from '@optcg/cards';
import { CardFace } from '../../art/index.ts';
import { Icon } from '../../art/Icon.tsx';
import { SCRIPTED } from '../../cards/scripts.ts';
import type { Rect } from '../board/layout.ts';
import { moves as dockMoves } from './dockPointer.ts';
import { CORNERS, fill, placed, savedSize, saveSize, type Corner } from './dockSize.ts';
import type { CardMove } from './moves.ts';
import { SectionButton } from '../rail/Rail.tsx';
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

/** What the preview shows: the scan, the live values with their reasons, the moves and the text. */
export function DockBody({
  g,
  handle,
  pinned,
  minimized = false,
  held = false,
  moves,
  artW,
  dock: ref,
}: {
  g: G;
  handle: string;
  pinned: boolean;
  minimized?: boolean;
  /** Shown over the mat while the card is held: a kept preview may be there too, and has the ids. */
  held?: boolean;
  moves: CardMove[];
  artW: number;
  /** The box around it, which has the tilt. */
  dock?: RefObject<HTMLElement | null>;
}) {
  const c = g.cardOf(handle);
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
    <div id={held ? undefined : 'dock-text-body'}>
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
        const el = ref?.current;
        if (!el) return;
        el.dataset.tilt = '';
        el.style.setProperty('--tilt-y', `${((px - 0.5) * 16).toFixed(1)}deg`);
        el.style.setProperty('--tilt-x', `${((0.5 - py) * 12).toFixed(1)}deg`);
        el.style.setProperty('--foil-x', `${Math.round((1 - px) * 100)}%`);
        el.style.setProperty('--foil-y', `${Math.round(py * 100)}%`);
      }}
      onPointerLeave={() => {
        const el = ref?.current;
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
      <CardFace card={card} side={c.owner} plates={false} />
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

  return (
    <>
      <div className="dock-body" hidden={minimized}>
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
        id={held ? undefined : 'dock-text'}
        hidden={minimized}
        {...(pinned ? { tabIndex: 0, role: 'group', 'aria-label': 'Card text' } : {})}
      >
        {text}
      </div>
    </>
  );
}

/** The size the player last gave it: every card opens at it. */
let lastSize = savedSize();

export function CardDock({
  g,
  handle,
  pinned,
  rect,
  onClose,
  onKeep,
  corners,
  wantFocus = false,
  onFocused,
  moves = [],
  section,
}: {
  /** As a section of the side panel, which the mat does not have. */
  section: {
    /** The title bar only: the player's choice, or no room for more. */
    minimized: boolean;
    onMinimize: () => void;
    /** The height the card's text needs, so the side panel can make room for it (rail/stack.ts). */
    onWant: (h: number) => void;
  } | null;
  /** What the player can do with the card now (moves.ts); empty when nothing. */
  moves?: CardMove[];
  g: G;
  handle: string;
  /** The preview stays (the card was clicked): it can be read, focused and closed. */
  pinned: boolean;
  /** Where the preview docks: its place in the rail (layout.ts `dock`). */
  rect: Rect;
  onClose: () => void;
  /** A passing preview was pulled by a corner: it stays. */
  onKeep: () => void;
  /** It can be pulled now (not while the pointer is after something on the board). */
  corners: boolean;
  /** The keyboard asked for the preview (I, Enter on a card): focus moves into it, once. */
  wantFocus?: boolean;
  onFocused?: () => void;
}) {
  const minimized = !!section?.minimized;
  const ref = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const pull = useRef<{ corner: Corner; from: Rect; x: number; y: number } | null>(null);
  // Its own place holds until the game asks something, or the window changes: then the box keeps its
  // size as far as its usual place allows, so that it never lies over a new question's buttons.
  const page = g.L.mat?.page ?? { x: 0, y: 0, w: g.L.W, h: g.L.H };
  const key = `${g.ctl.focusDecision} ${page.w} ${page.h}`;
  const [own, setOwn] = useState<{ key: string; box: Rect } | null>(null);
  // (In the side panel a passing one keeps to its place there, so that it never covers the board.)
  const box =
    minimized || (section && !pinned)
      ? null
      : pinned && own?.key === key
        ? own.box
        : lastSize && placed(lastSize, rect, page);
  const resize = (to: Rect | null) => {
    lastSize = to && { w: to.w, h: to.h };
    setOwn(to && { key, box: to });
  };
  const c = g.cardOf(handle);
  // A keyboard request moves focus to the close button, so the dialog's name and the card text
  // are read; a click never moves focus (the action bar or the card keeps it).
  useEffect(() => {
    if (!pinned || !wantFocus) return;
    ref.current?.querySelector<HTMLElement>('.dock-close')?.focus();
    onFocused?.();
  });
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [handle]);
  useLayoutEffect(() => {
    const el = ref.current;
    const inner = scroller.current;
    if (!el || !inner) return;
    const more = () =>
      el.toggleAttribute(
        'data-more',
        inner.scrollHeight - inner.clientHeight - inner.scrollTop > 2,
      );
    const measure = () => {
      more();
      if (section && !minimized && !box)
        section.onWant(Math.ceil(inner.scrollHeight + el.offsetHeight - inner.clientHeight));
    };
    measure();
    const ro = new ResizeObserver(measure);
    for (const x of [el, ...inner.children]) ro.observe(x);
    inner.addEventListener('scroll', more);
    return () => {
      ro.disconnect();
      inner.removeEventListener('scroll', more);
    };
  });
  if (!c?.card) return null;
  const card = c.card;
  // The art keeps 63:88 at every dock size (board.md §3.12, review M3-29).
  // Two fifths of the preview's width, which is the rail's: the facts beside it keep the rest.
  const { look, art: artW } = box
    ? fill(box)
    : { look: '', art: Math.max(110, Math.min(240, Math.round(rect.w * 0.4))) };
  return (
    <div
      ref={ref}
      className={`dock ${pinned ? 'pinned' : ''} ${minimized ? 'min' : box ? look : section && rect.h < 250 ? 'tight' : ''}`}
      // As tall as the card's text needs, up to its place's height: a short card covers less.
      style={
        box
          ? {
              left: box.x,
              top: box.y,
              width: box.w,
              // (A passing one is no taller than its text, so it covers less.)
              [pinned ? 'height' : 'maxHeight']: box.h,
            }
          : { left: rect.x, top: rect.y, width: rect.w, maxHeight: rect.h }
      }
      tabIndex={-1}
      // Passing (hover, focus): never a Tab stop (M3-30), nothing focusable inside, and
      // (pointer-events: none, but for its corners) it never takes a click from what is under it; Game.tsx keeps it open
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
      {/* A preview that stays has a close button; a passing one holds nothing to press (M3-30). */}
      {pinned && (
        <div
          className="dock-bar"
          // A press here never moves keyboard focus: focus returning to the card would reopen the
          // preview that ✕ just closed, and the action bar keeps its focus.
          onMouseDown={(e) => e.preventDefault()}
        >
          {minimized && <span className="dock-bar-name">{card.name}</span>}
          {section && (
            <SectionButton name="card details" open={!minimized} onClick={section.onMinimize} />
          )}
          {!minimized && (
            <button
              type="button"
              className="dock-btn"
              aria-label={box ? 'Normal size' : 'Larger'}
              title={box ? 'Normal size' : 'Larger'}
              onClick={() => {
                resize(box ? null : placed({ w: 720, h: 600 }, rect, page, page.h));
                saveSize(lastSize);
              }}
            >
              <Icon name="corners" size={16} />
            </button>
          )}
          <button
            type="button"
            className="dock-btn dock-x dock-close"
            aria-label="Close (Escape)"
            title="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
      )}
      {minimized && !pinned && (
        <div className="dock-bar">
          <span className="dock-bar-name">{card.name}</span>
        </div>
      )}
      {/* (No tabindex: a passing one is clipped, not scrolled, so no browser makes it a Tab stop, and
          one that stays holds the card's text, which is one.) */}
      <div ref={scroller} className="dock-scroll">
        <DockBody
          g={g}
          handle={handle}
          pinned={pinned}
          minimized={minimized}
          moves={moves}
          artW={artW}
          dock={ref}
        />
      </div>
      <span className="dock-more" aria-hidden="true">
        <Icon name="right" size={14} />
      </span>
      {/* (For a pointer only: the button in the title bar does it for the keys.) */}
      {(pinned || corners) &&
        !minimized &&
        CORNERS.map((corner) => (
          <div
            key={corner}
            className={`dock-corner ${corner}`}
            aria-hidden="true"
            onMouseDown={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              if (e.button !== 0 || !e.isPrimary) return;
              const { x, y, width: w, height: h } = ref.current!.getBoundingClientRect();
              e.currentTarget.setPointerCapture(e.pointerId);
              pull.current = { corner, from: { x, y, w, h }, x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              const p = pull.current;
              if (p?.corner !== corner) return;
              const [dx, dy] = [e.clientX - p.x, e.clientY - p.y];
              if (!dockMoves || (!dx && !dy)) return;
              if (!pinned) onKeep();
              resize(dockMoves.pulled(p.from, corner, dx, dy, page));
            }}
            onLostPointerCapture={() => {
              pull.current = null;
              saveSize(lastSize);
            }}
          />
        ))}
    </div>
  );
}
