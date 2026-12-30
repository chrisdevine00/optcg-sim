/**
 * A card on the playmat, drawn as it lies on a table: whole, turned when it is rested, the
 * opponent's upside down, given DON!! tucked under its foot. Only what the print cannot say is on it:
 * a changed power beside the printed one, a changed cost as a die on the cost, a gained keyword, and
 * frost on a card that does not refresh.
 *
 * The button is the card's outline on the screen (`data-handle`, as on the normal board, so taps, keys
 * and drags find it). In it, `.mc-lift` moves (a lift, a fan's turn, a flight) and `.mc-in` turns.
 */
import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from 'react';
import type { Card } from '@optcg/cards';
import type { PlayerId, ViewCard } from '@optcg/engine';
import { CardFace } from '../../art/index.ts';
import { Icon } from '../../art/Icon.tsx';
import type { CardDeco } from '../board/Board.tsx';
import type { Rect } from '../board/layout.ts';
import { num } from '../game/text.ts';

const KEYWORDS = ['Blocker', 'Rush', 'Rush: Character', 'Double Attack', 'Banish', 'Unblockable'];

export type MatCardZone = 'leader' | 'characters' | 'stage' | 'hand' | 'life';

export interface MatCardProps {
  view: ViewCard;
  def: Card | undefined;
  /** Its outline on the board, as it lies. */
  at: Rect;
  /** The card upright, and how much smaller it is drawn. */
  size: { w: number; h: number };
  k?: number;
  zone: MatCardZone;
  theirs?: boolean;
  /** Whose card it is: their choice of art. */
  owner: PlayerId;
  /** Lying on its side: rested, or a Life card. */
  lying?: boolean;
  /** A hand's card: its lean in degrees, and how far it rises when it is looked at. */
  turn?: number;
  up?: number;
  /** Moved out of its place, in px (the attacker leans towards its target). */
  shift?: { x: number; y: number } | undefined;
  z?: number;
  label: string;
  deco: CardDeco;
  /** What it adds as a Counter now. */
  counter?: number | null;
  /** Its number in an order being made, or among the chosen. */
  step?: number | null;
  /** Shown, and not to be chosen. */
  off?: boolean;
  /** How many of it lie here. */
  copies?: number;
  className?: string;
  tabIndex: number;
  dataZone: string;
  dataItem: number;
  onClick: (e: MouseEvent<HTMLElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  onFocus: () => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  children?: ReactNode;
}

/** Printed means in the card's keyword list, or a keyword line of its own text. */
const prints = (def: Card | undefined, k: string) =>
  !!def &&
  ((def.keywords as readonly string[]).includes(k) ||
    new RegExp(`(^|\\n)\\s*\\[${k}\\]`).test(def.effectText));

export function MatCard(p: MatCardProps) {
  const { view: c, def, at, size, deco: d, k = 1 } = p;
  const inHand = p.zone === 'hand';
  const power = d.power !== undefined ? d.power : c.power;
  const printed = def?.power ?? null;
  const raised = power !== null && printed !== null && power > printed;
  const changed = power !== null && printed !== null && power !== printed;
  const cost = inHand ? (c.playCost ?? c.cost) : c.cost;
  const costNow =
    cost !== null && def?.cost != null && cost !== def.cost ? Math.max(0, cost) : null;
  const gained = c.keywords.filter((w) => KEYWORDS.includes(w) && !prints(def, w));
  const frozen = !!c.noRefresh && !inHand;
  const angle = (p.lying ? 90 : 0) + (p.theirs ? 180 : 0);
  // Every strip shows its "+1000", closer together when there are many.
  const strip = Math.min(size.h * 0.065, (size.h * 0.22) / Math.max(1, c.don));
  const cls = [
    'bc',
    'mc',
    `bc-${p.zone}`,
    p.theirs ? 'theirs' : '',
    p.lying ? 'lying' : '',
    c.rested && !inHand ? 'rested' : '',
    d.legal ? 'legal' : '',
    d.subject && !d.legal ? 'subject' : '',
    d.selected ? 'selected' : '',
    d.dim ? 'dim' : '',
    d.battle ? 'battle' : '',
    d.raised ? 'raised' : '',
    d.acting ? 'acting' : '',
    p.off ? 'off' : '',
    frozen ? 'frozen' : '',
    p.className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  const style: CSSProperties = {
    // From its middle, so that a card that turns does not jump.
    transform: `translate(${at.x + at.w / 2}px, ${at.y + at.h / 2}px)`,
    marginLeft: -at.w / 2,
    marginTop: -at.h / 2,
    width: at.w,
    height: at.h,
    ['--card-w' as string]: `${size.w}px`,
    ['--card-h' as string]: `${size.h}px`,
    ['--turn' as string]: `${p.turn ?? 0}deg`,
    ['--up' as string]: `${-(p.up ?? 0)}px`,
    ['--sx' as string]: `${p.shift?.x ?? 0}px`,
    ['--sy' as string]: `${p.shift?.y ?? 0}px`,
    ...(p.z !== undefined ? { zIndex: p.z } : {}),
  };
  return (
    <button
      type="button"
      className={cls}
      style={style}
      aria-haspopup="menu"
      tabIndex={p.tabIndex}
      data-handle={c.handle}
      data-zone={p.dataZone}
      data-item={p.dataItem}
      data-card={c.card ?? undefined}
      data-glyph={d.glyph ?? undefined}
      onClick={p.onClick}
      onKeyDown={p.onKeyDown}
      onFocus={p.onFocus}
      onPointerEnter={p.onPointerEnter}
      onPointerLeave={p.onPointerLeave}
    >
      <span className="sr-only">{p.label}</span>
      <span className="mc-lift" aria-hidden="true">
        <span className="mc-in" style={{ transform: `rotate(${angle}deg) scale(${k})` }}>
          {c.don > 0 && (
            <span className="don-under" data-n={c.don}>
              {Array.from({ length: c.don }, (_, i) => (
                <i key={i} style={{ transform: `translateY(${(i + 1) * strip}px)`, zIndex: -i }} />
              ))}
            </span>
          )}
          <span className="bc-face">
            {/* (A card whose picture shows has them printed: mat.css hides the plates there.) */}
            {def ? <CardFace card={def} side={p.owner} /> : <span className="face back-face" />}
          </span>
          <span className="mc-ring" />
          {changed && !inHand && (
            // (Keyed by the number: a changed power is a new element, so it flashes.)
            <span key={power} className={`mc-pow num ${raised ? 'up' : 'down'}`}>
              <span className="mc-txt">{num(power)}</span>
            </span>
          )}
          {costNow !== null && (
            <span key={`c${costNow}`} className="mc-die num">
              <span className="mc-txt">{costNow}</span>
            </span>
          )}
          {gained.length > 0 && (
            <span className="mc-kws">
              {gained.map((w) => (
                <span key={w} className="kwbox ability">
                  <span className="mc-txt">{w}</span>
                </span>
              ))}
            </span>
          )}
        </span>
        {frozen && (
          <span className="mc-frost">
            <Icon name="snowflake" size="70%" />
          </span>
        )}
        {p.counter ? (
          <span className={`mc-counter num${d.raised ? ' on' : ''}`}>+{num(p.counter)}</span>
        ) : null}
        {p.step ? <span className="mc-step num">{p.step}</span> : null}
        {(p.copies ?? 1) > 1 && <span className="mc-copies num">×{p.copies}</span>}
        {p.children}
      </span>
    </button>
  );
}
