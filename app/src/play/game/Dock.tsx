/**
 * A card's details in a game (board.md §3.12; its look since 2026-12-30, owner): its name and what it is
 * doing, the card, its numbers as they are now, its words. The same everywhere, so that it is learned
 * once: in the side panel, over the opponent's side of the mat, and on a phone as a sheet from the foot
 * of the screen. In a lesson the guide has it (guide/Guide.tsx).
 *
 * On hover or focus it is a passing preview, hidden from assistive technology and holding nothing
 * focusable. Once the card is clicked (or held under a finger, or I, or its name in the bar) it
 * **stays**: a non-modal dialog named for the card, with a real close button, and the board under it
 * keeps working. A phone's covers the cards, so a press beside it closes it, and so does a question of
 * the game.
 *
 * Its words scroll, and they alone: the name and the close button stay (owner: "a lot of times I
 * couldn't scroll when I needed to"). With the mouse on the card or on its preview the wheel scrolls it
 * (dockPointer.ts), and an arrow at the foot says that there is more.
 *
 * Except on a phone it can be made bigger by its corners (owner, 2026-12-27 and 28; dockSize.ts): a
 * passing one stays from then on. One that stays has a button for it too.
 */
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { automation } from '@optcg/cards';
import { CardFace } from '../../art/index.ts';
import { Icon } from '../../art/Icon.tsx';
import { CardText, Numbers, type CardNumber } from '../../cards/CardWords.tsx';
import { SCRIPTED } from '../../cards/scripts.ts';
import type { Rect } from '../board/layout.ts';
import { moves as dockMoves } from './dockPointer.ts';
import { CORNERS, fill, placed, savedSize, saveSize, type Corner } from './dockSize.ts';
import { SectionButton } from '../rail/Rail.tsx';
import type { G } from './ui.ts';

export interface DockState {
  handle: string | null;
  pinned: boolean;
  how: 'hover' | 'focus';
}

const viewOf = (g: G, handle: string, owner: string) =>
  Object.values(g.view.zones[owner as 'p1'])
    .flat()
    .find((x) => x.handle === handle);

/** So many words that the picture gives them its room. */
export function isLong(g: G, handle: string, most = 200): boolean {
  const c = g.cardOf(handle)?.card;
  return !!c && c.effectText.length + (c.triggerText ?? '').length > most;
}

/** Whose it is, where it is and how it stands, in the few words under its name. */
export function stateOf(g: G, handle: string): string {
  const c = g.cardOf(handle);
  if (!c?.card) return '';
  const mine = c.owner === g.me;
  const whose = mine ? 'your' : 'their';
  if (c.zone === 'hand') return `In ${whose} hand`;
  if (c.zone === 'trash') return `In ${whose} trash`;
  if (c.zone === 'life') return mine ? 'Your Life card' : 'Their Life card';
  const v = viewOf(g, handle, c.owner);
  if (!v || !['leader', 'characters', 'stage'].includes(c.zone)) return 'A card you are looking at';
  return [
    !mine && `Their ${c.card.category}`,
    v.don > 0 && `${v.don} DON!!`,
    v.rested ? 'Rested' : 'Active',
  ]
    .filter(Boolean)
    .join(' · ');
}

/** Its numbers as they are now: one that is not what the card says has a color, and what it was. */
export function numbersNow(g: G, handle: string): CardNumber[] {
  const c = g.cardOf(handle);
  const card = c?.card;
  if (!c || !card) return [];
  const v = viewOf(g, handle, c.owner);
  const n = (
    label: string,
    now: number | null | undefined,
    was: number | null,
    better = 1,
    sign = '',
  ): CardNumber[] => {
    if (was === null && (now === null || now === undefined)) return [];
    const is = now ?? was!;
    const more = Math.sign(is - (was ?? is)) * better;
    return [
      {
        label: more ? `${label}, was ${sign}${was}` : label,
        value: `${sign}${is}`,
        tone: more > 0 ? 'up' : more < 0 ? 'down' : undefined,
      },
    ];
  };
  const power = n('Power', c.power, card.power);
  if (card.category === 'Leader') {
    const left = c.zone === 'leader' ? g.view.zones[c.owner].life.length : null;
    return [
      ...power,
      ...(left === null
        ? n('Life', card.life, card.life)
        : [{ label: 'Life left', value: `${left}` }]),
    ];
  }
  // (To play a card for less is good; on the field a lower cost makes it easier to remove.)
  const cost =
    c.zone === 'hand'
      ? n('Cost', c.playCost, card.cost, -1)
      : n('Cost', v?.cost == null ? card.cost : Math.max(0, v.cost), card.cost);
  return [...cost, ...power, ...n('Counter', c.counter, card.counter, 1, '+')];
}

/** The card, its numbers and its words. */
export function DockBody({
  g,
  handle,
  artW,
  id,
}: {
  g: G;
  handle: string;
  artW: number;
  /** Of its words, which describe the dialog. */
  id?: string;
}) {
  const c = g.cardOf(handle);
  if (!c?.card) return null;
  const card = c.card;
  return (
    <>
      <div
        className="dock-art"
        // The kept preview's card tilts toward the pointer and its foil follows it (styles/fx.css;
        // decoration only, and only where the `fx` class allows it).
        onPointerMove={(e) => {
          const el = e.currentTarget.closest<HTMLElement>('.dock');
          if (!el || e.pointerType === 'touch') return;
          const box = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - box.x) / box.width;
          const py = (e.clientY - box.y) / box.height;
          el.dataset.tilt = '';
          el.style.setProperty('--tilt-y', `${((px - 0.5) * 16).toFixed(1)}deg`);
          el.style.setProperty('--tilt-x', `${((0.5 - py) * 12).toFixed(1)}deg`);
          el.style.setProperty('--foil-x', `${Math.round((1 - px) * 100)}%`);
          el.style.setProperty('--foil-y', `${Math.round(py * 100)}%`);
        }}
        onPointerLeave={(e) => {
          const el = e.currentTarget.closest<HTMLElement>('.dock');
          if (!el) return;
          delete el.dataset.tilt;
          for (const v of ['--tilt-x', '--tilt-y', '--foil-x', '--foil-y'])
            el.style.removeProperty(v);
        }}
        style={{
          ['--card-w' as string]: `${artW}px`,
          ['--card-h' as string]: `${Math.round((artW * 88) / 63)}px`,
        }}
      >
        {/* The bare scan (or the chosen face): its values are listed beside it, never on it. */}
        <CardFace card={card} side={c.owner} plates={false} />
      </div>
      <Numbers of={numbersNow(g, handle)} />
      <div className="dock-text card-words" id={id}>
        <CardText card={card} />
        {automation(card, SCRIPTED) === 'not-automated' && (
          <p className="dock-hands">
            The game does not play this effect yet: the card counts for its numbers and keywords
            only.
          </p>
        )}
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
  section,
  sheet = null,
  under = 0,
  long = false,
}: {
  /** As a section of the side panel, which the mat does not have. */
  section: {
    /** The title bar only: the player's choice, or no room for more. */
    minimized: boolean;
    onMinimize: () => void;
    /** The height the card's text needs, so the side panel can make room for it (rail/stack.ts). */
    onWant: (h: number) => void;
  } | null;
  /** A phone: it comes from the foot of the screen, and stops this far under the top. */
  sheet?: number | null;
  /** What is above this stays in use while it is open (a lesson's task). */
  under?: number;
  /** Its text is long (isLong): the picture is smaller. */
  long?: boolean;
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
    minimized || sheet !== null || (section && !pinned)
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
  // A phone's lies over the cards: it goes when the game asks something.
  const asked = g.ctl.focusDecision;
  const [opened] = useState(asked);
  useEffect(() => {
    if (sheet !== null && asked !== opened) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asked, opened, sheet]);
  if (!c?.card) return null;
  const card = c.card;
  // The art keeps 63:88 at every dock size (board.md §3.12, review M3-29).
  // In the side panel the whole card, where there is the height for it and its words.
  const whole = !!section && !box && rect.h >= 620;
  const { look, art: artW } = box
    ? fill(box)
    : sheet !== null
      ? { look: 'sheet', art: long ? 120 : 184 }
      : whole
        ? { look: 'whole', art: rect.w - 34 }
        : { look: section && rect.h < 250 ? 'tight' : '', art: long ? 88 : section ? 120 : 100 };
  return (
    <>
      {sheet !== null && <div className="dock-back" style={{ top: under }} onClick={onClose} />}
      <div
        ref={ref}
        className={`dock ${pinned ? 'pinned' : ''} ${minimized ? 'min' : look}`}
        // As tall as the card's text needs, up to its place's height: a short card covers less.
        style={
          sheet !== null
            ? { maxHeight: `calc(100dvh - ${sheet}px)` }
            : box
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
        <div
          className="dock-bar"
          // A press here never moves keyboard focus: focus returning to the card would reopen the
          // preview that ✕ just closed, and the action bar keeps its focus.
          onMouseDown={(e) => e.preventDefault()}
        >
          <div className="dock-title">
            <h2 className="dock-name">{card.name}</h2>
            {!minimized && <p className="dock-state">{stateOf(g, handle)}</p>}
          </div>
          {/* A preview that stays has a close button; a passing one holds nothing to press (M3-30). */}
          {pinned && (
            <>
              {section && (
                <SectionButton name="card details" open={!minimized} onClick={section.onMinimize} />
              )}
              {!minimized && sheet === null && (
                <button
                  type="button"
                  className="dock-btn dock-size"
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
                className="dock-btn dock-close"
                aria-label="Close (Escape)"
                title="Close"
                onClick={onClose}
              >
                <Icon name="close" size={20} />
              </button>
            </>
          )}
        </div>
        {/* (No tabindex on a passing one: it is clipped, not scrolled, so no browser makes it a Tab stop.) */}
        <div
          ref={scroller}
          className="dock-scroll"
          hidden={minimized}
          {...(pinned ? { tabIndex: 0, role: 'group', 'aria-label': 'Card text' } : {})}
        >
          <div className="dock-in">
            <DockBody g={g} handle={handle} artW={artW} id="dock-text-body" />
          </div>
        </div>
        <span className="dock-more" aria-hidden="true">
          <Icon name="right" size={14} />
        </span>
        {/* (For a pointer only: the button in the title bar does it for the keys.) */}
        {(pinned || corners) &&
          !minimized &&
          sheet === null &&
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
    </>
  );
}
