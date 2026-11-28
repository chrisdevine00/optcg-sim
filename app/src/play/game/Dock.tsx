/**
 * The preview dock and its pinned state, the inspector (board.md §3.12, C19): the card bigger, with
 * our own rendering of its text, its live values with a breakdown, and the "Effect not automated"
 * badge. Pinned, it takes focus; Escape unpins it and returns focus to the card.
 */
import { useEffect, useRef } from 'react';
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
  return text
    .split('\n')
    .map((line, i) => (
      <p key={i}>
        {line
          .split(/(\[[^\]]+\])/)
          .map((part, j) => (/^\[[^\]]+\]$/.test(part) ? <b key={j}>{part}</b> : part))}
      </p>
    ));
}

export function CardDock({
  g,
  handle,
  pinned,
  rect,
  onClose,
}: {
  g: G;
  handle: string;
  pinned: boolean;
  rect: Rect;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const c = g.cardOf(handle);
  useEffect(() => {
    if (pinned) ref.current?.querySelector<HTMLElement>('.dock-close')?.focus();
  }, [pinned, handle]);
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
  // The art keeps 63:88 at every dock size (board.md §3.12, review M3-29).
  // Half the dock's width: 240 px in the 480 px dock at 1920 (board.md §3.12), 200 at 1280.
  const artW = Math.max(140, Math.min(240, Math.round(rect.w / 2)));
  return (
    <div
      ref={ref}
      className={`dock ${pinned ? 'pinned' : ''}`}
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
      aria-label={pinned ? `Inspector: ${card.name}` : undefined}
      aria-hidden={pinned ? undefined : true}
      // Chrome makes a scrolling box with nothing focusable inside a Tab stop of its own. When the
      // card text overflows (wider fonts on Linux), the hover preview became one: an aria-hidden Tab
      // stop the audit found "fully hidden" (2026-11-28, drill-don on CI). -1 keeps it out of the order.
      tabIndex={pinned ? undefined : -1}
      // The hover preview is never a Tab stop (M3-30): it holds nothing focusable, and (pointer-events: none)
      // it never takes a click from what is under it. Game.tsx keeps it open while the pointer is inside its
      // box (WCAG 1.4.13 hoverable, M10 W5-1).
      role={pinned ? 'dialog' : undefined}
      // The card's text is the dialog's description, so it is read on open (M3 pass F7).
      aria-describedby={pinned ? 'dock-text-body' : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      }}
    >
      {pinned && (
        <div className="dock-head">
          <h2>{card.name} · pinned</h2>
          <button
            type="button"
            className="iconbtn dock-close"
            aria-label="Unpin and close (Escape)"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
      )}
      <div className="dock-body">
        <div
          className="dock-art"
          style={{
            ['--card-w' as string]: `${artW}px`,
            ['--card-h' as string]: `${Math.round((artW * 88) / 63)}px`,
          }}
        >
          <CardFace card={card} />
        </div>

        <div className="dock-info">
          {!pinned && <h2 className="dock-name">{card.name}</h2>}
          <p className="subtle">
            {card.id} · {card.category} · {card.colors.join(' / ')}
          </p>
          {card.types.length > 0 && <p className="subtle">{card.types.join(' / ')}</p>}
          <dl className="stats">
            {card.cost !== null && (
              <>
                <dt>Cost</dt>
                <dd>
                  {vc?.cost !== undefined && vc.cost !== null && vc.cost !== card.cost
                    ? `${vc.cost} (printed ${card.cost})`
                    : card.cost}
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
        </div>
      </div>
      {/* Pinned: the text scrolls inside, by keyboard too, with shadow cues (M3-29). */}
      <div
        className="dock-text"
        id="dock-text"
        tabIndex={pinned ? 0 : undefined}
        aria-label={pinned ? 'Card text' : undefined}
      >
        {/* The dialog's description (M3 re-run F7): an unlabelled wrapper, so NVDA reads the text
            itself, not the scroll region's "Card text" label. */}
        <div id="dock-text-body">
          {auto === 'not-automated' && <span className="chip warning">Effect not automated</span>}
          {card.effectText ? rich(card.effectText) : <p className="subtle">No effect text.</p>}
          {card.triggerText && (
            <p>
              <b>[Trigger]</b> {card.triggerText}
            </p>
          )}
          {auto === 'not-automated' && pinned && (
            <p className="subtle">
              This card&apos;s effect is not automated yet: it plays for its power, cost, Counter
              and verified keywords, and its effect does not happen.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
