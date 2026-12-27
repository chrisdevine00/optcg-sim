/**
 * A card on the board or in the hand (board.md §2.3–§2.5).
 *
 * With "Card faces: Full card" (the default, M11) nothing is drawn on the card: the whole scan shows,
 * and only what the print cannot say sits beside it as small tags (a changed power or cost, given
 * DON!!, a keyword an effect gave, state, the available action): at the card's right, below a rested
 * card, above a hand card. With "Art window" or "Text first", or when no image loads, live values sit
 * on opaque plates on the card as before, upright when the card is rested, with one chip per slot.
 * Both are rendered; the stylesheet shows one (`.bc.clean` unless the face fell back to text).
 */
import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from 'react';
import type { Card } from '@optcg/cards';
import type { ViewCard } from '@optcg/engine';
import { Icon } from '../../art/Icon.tsx';
import { CardFace, useFaceMode } from '../../art/index.ts';
import { num } from '../game/text.ts';

export type Glyph = 'play' | 'attack' | 'don' | 'target' | 'block' | 'ability' | 'pick';
export const GLYPHS: Record<Glyph, [string, string]> = {
  play: ['▶', 'can be played'],
  attack: ['⚔', 'can attack'],
  don: ['◆', 'can receive DON!!'],
  target: ['⌖', 'can be targeted'],
  block: ['⌖', 'can block'],
  ability: ['⚡', 'ability ready'],
  pick: ['✓', 'chosen'],
};

/** Keyword plates (board.md §2.3): a glyph at compact density, a short word at roomy. */
const KW: Record<string, [string, string]> = {
  Blocker: ['⛨', 'Blocker'],
  Rush: ['»', 'Rush'],
  'Rush: Character': ['»C', 'Rush: C'],
  'Double Attack': ['×2', 'Double'],
  Banish: ['⊘', 'Banish'],
  Unblockable: ['⤳', 'Unblockable'],
  Trigger: ['T', 'Trigger'],
};

export interface Chip {
  text: string;
  tone?: 'you' | 'opp' | 'attack' | 'warn' | 'don' | 'pick';
}

export interface BoardCardProps {
  view: ViewCard;
  def: Card | undefined;
  /** Box to centre the card in (slot or hand position), in board pixels. */
  box: { x: number; y: number; w: number; h: number };
  size: { w: number; h: number };
  roomy: boolean;
  label: string;
  zone: 'leader' | 'characters' | 'stage' | 'hand' | 'trash' | 'mulligan' | 'life';
  /** The mat, upright: a rested card is drawn this much smaller, to stay in its column. */
  restScale?: number | undefined;
  /** Drawn landscape (a Life stack card) without being rested: no "Rested" chip. */
  turned?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Given DON!! add power on the owner's turn only (CR 6-5-5-2); off-turn badges are outlined. */
  donLive?: boolean;
  glyph?: Glyph | null;
  legal?: boolean;
  /** The card a prompt on the board is about: the quiet outline, no action mark. */
  subject?: boolean;
  /** The coach's pick, after a hint was asked: the spotlight. */
  pick?: boolean;
  selected?: boolean;
  dim?: boolean;
  /** The opponent's acting card (orange ring plus a word chip). */
  acting?: string | null;
  battle?: boolean;
  /** Raised in the hand (staged counter, hover). */
  raised?: boolean;
  chips?: Chip[];
  tabIndex?: number;
  hidden?: boolean;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  onFocus?: () => void;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  dataZone?: string;
  dataItem?: number;
  describedBy?: string;
  children?: ReactNode;
}

export function BoardCard(p: BoardCardProps) {
  const { view: c, def, size, box } = p;
  const rested =
    c.rested &&
    p.zone !== 'hand' &&
    p.zone !== 'trash' &&
    p.zone !== 'mulligan' &&
    p.zone !== 'life';
  const turned = rested || !!p.turned;
  const k = rested ? (p.restScale ?? 1) : 1;
  const bw = turned ? size.h * k : size.w;
  const bh = turned ? size.w * k : size.h;
  const x = box.x + (box.w - bw) / 2;
  const y = box.y + (box.h - bh) / 2;
  const basePower = def?.power ?? null;
  const baseCost = def?.cost ?? null;
  const pDir =
    c.power !== null && basePower !== null && c.power !== basePower
      ? c.power > basePower
        ? 'buff'
        : 'debuff'
      : '';
  const cDir =
    c.cost !== null && baseCost !== null && c.cost !== baseCost
      ? c.cost > baseCost
        ? 'buff'
        : 'debuff'
      : '';
  const isEvent = def?.category === 'Event';
  const timing = isEvent ? (def?.effectText.match(/\[(Counter|Main)\]/)?.[0] ?? '[Event]') : null;
  const kws = [...c.keywords.filter((k) => KW[k]), ...(def?.triggerText ? ['Trigger'] : [])];
  const kwText = kws.length
    ? p.roomy
      ? `${KW[kws[0]!]![1]}${kws.length > 1 ? ` +${kws.length - 1}` : ''}`
      : `${kws
          .slice(0, 2)
          .map((k) => KW[k]![0])
          .join(' ')}${kws.length > 2 ? ` +${kws.length - 2}` : ''}`
    : '';
  const chips = (p.chips ?? []).filter(Boolean);
  const chipText = [rested ? '⟳ Rested' : null, ...chips.map((ch) => ch.text)]
    .filter(Boolean)
    .join(' · ');
  const chipTone = chips[0]?.tone ?? '';
  const clean = useFaceMode() === 'full';
  // Keywords the card has now that its print does not show (an effect gave them).
  // (Printed means in the card's keyword list, or a keyword line of its own text: "[Blocker] (…)".)
  const printsKw = (k: string) =>
    !!def &&
    ((def.keywords as readonly string[]).includes(k) ||
      new RegExp(`(^|\\n)\\s*\\[${k}\\]`).test(def.effectText));
  const gained = c.keywords.filter((k) => KW[k] && !printsKw(k));
  const inHand = p.zone === 'hand' || p.zone === 'mulligan';
  const style: CSSProperties = {
    ...p.style,
    left: x,
    top: y,
    width: bw,
    height: bh,
    ['--card-w' as string]: `${size.w}px`,
    // --card-h is computed on :root, so it must be set wherever --card-w changes (63:88, M3-14).
    ['--card-h' as string]: `${size.h}px`,
    ['--face-x' as string]: `${(bw - size.w) / 2}px`,
    ['--face-y' as string]: `${(bh - size.h) / 2}px`,
    ...(k === 1 ? {} : { ['--rest-scale' as string]: k }),
  };
  const cls = [
    'bc',
    `bc-${p.zone}`,
    rested ? 'rested' : '',
    p.turned ? 'turned' : '',
    p.className ?? '',
    p.legal ? 'legal' : '',
    p.subject && !p.legal ? 'subject' : '',
    p.pick ? 'pick' : '',
    c.noRefresh && !inHand ? 'frozen' : '',
    p.selected ? 'selected' : '',
    p.dim ? 'dim' : '',
    p.acting ? 'acting' : '',
    p.battle ? 'battle' : '',
    p.raised ? 'raised' : '',
    p.hidden ? 'veiled' : '',
    clean ? 'clean' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const showStats = p.zone !== 'trash';
  // On the mat, upright, a rested neighbour ends at the gap, so the strips stay in it.
  const step = Math.max(3, Math.min(12, 34 / Math.max(1, c.don)));
  const strip = p.restScale && !rested ? Math.min(step, 6 / Math.max(1, c.don)) : step;
  return (
    <button
      type="button"
      className={cls}
      style={style}
      aria-haspopup={p.zone === 'trash' ? 'dialog' : 'menu'}
      aria-describedby={p.describedBy}
      tabIndex={p.tabIndex ?? -1}
      data-handle={c.handle}
      data-zone={p.dataZone}
      data-item={p.dataItem}
      data-card={c.card ?? undefined}
      data-glyph={p.glyph ?? undefined}
      onClick={p.onClick}
      onKeyDown={p.onKeyDown}
      onFocus={p.onFocus}
      onPointerEnter={p.onPointerEnter}
      onPointerLeave={p.onPointerLeave}
    >
      <span className="sr-only">{p.label}</span>
      {c.don > 0 && (
        // Given DON!! are tucked under the card's left edge, each showing a strip, so they can be
        // counted by eye as at a table; they turn with the card when it rests (slice 5).
        <span className="don-under" data-n={c.don} aria-hidden="true">
          {Array.from({ length: c.don }, (_, i) => (
            <i key={i} style={{ left: -(i + 1) * strip }} />
          ))}
        </span>
      )}
      <span className="bc-face" aria-hidden="true">
        {def ? <CardFace card={def} plates={false} /> : <span className="face back-face" />}
        {/* Over a whole card's print: a changed cost as a die, and frost on one that does not refresh. */}
        {clean && showStats && c.cost !== null && cDir && (
          <span key={c.cost} className="mc-die num">
            {Math.max(0, c.cost)}
          </span>
        )}
        {c.noRefresh && !inHand && (
          <span className="mc-frost">
            <Icon name="snowflake" size="70%" />
          </span>
        )}
      </span>
      {showStats && c.cost !== null && (
        <span className={`bp cost ${cDir}`} aria-hidden="true">
          {Math.max(0, c.cost)}
          {cDir === 'buff' ? '▲' : cDir === 'debuff' ? '▼' : ''}
        </span>
      )}
      {showStats && timing && (
        <span className="bp pow timing" aria-hidden="true">
          {timing}
        </span>
      )}
      {showStats && !timing && c.power !== null && (
        // (Keyed by the number: a changed power is a new element, so the pop plays; fx.css.)
        <span key={c.power} className={`bp pow ${pDir}`} aria-hidden="true">
          {num(c.power)}
          {pDir === 'buff' ? (
            <span className="ar">▲</span>
          ) : pDir === 'debuff' ? (
            <span className="ar">▼</span>
          ) : null}
        </span>
      )}
      {showStats && c.don > 0 && (
        <span className={`bp don ${p.donLive === false ? 'off' : ''}`} aria-hidden="true">
          <span className="d">◆</span>
          {c.don}
        </span>
      )}
      {showStats && kwText && (
        <span
          className={`bp kw ${p.roomy ? 'word' : ''}`}
          aria-hidden="true"
          title={kws.join(', ')}
        >
          {kwText}
        </span>
      )}
      {(p.zone === 'hand' || p.zone === 'mulligan') && (c.counter ?? def?.counter) ? (
        <span className="bp ctr" aria-hidden="true">
          +{c.counter ?? def?.counter}
        </span>
      ) : null}
      {p.glyph && (
        <span className={`glyph g-${p.glyph}`} aria-hidden="true">
          {GLYPHS[p.glyph][0]}
        </span>
      )}
      {chipText && (
        <span className={`cchip ${rested ? 'below' : 'mid'} ${chipTone}`} aria-hidden="true">
          {chipText}
        </span>
      )}
      {p.acting && !chipText && (
        <span className="cchip mid opp" aria-hidden="true">
          {p.acting}
        </span>
      )}
      {showStats && (
        <span className={`tags ${inHand ? 'above' : rested ? 'below' : 'side'}`} aria-hidden="true">
          {p.glyph && <span className={`tg act g-${p.glyph}`}>{GLYPHS[p.glyph][0]}</span>}
          {!timing && c.power !== null && pDir && (
            <span key={c.power} className={`tg pow ${pDir}`}>
              {num(c.power)}
              {pDir === 'buff' ? '▲' : '▼'}
            </span>
          )}
          {c.don > 0 && (
            <span className={`tg don ${p.donLive === false ? 'off' : ''}`}>
              <span className="d">◆</span>
              {c.don}
            </span>
          )}
          {gained.map((k) => (
            <span key={k} className="tg kw">
              {KW[k]![1]}
            </span>
          ))}
          {rested && (
            <span className="tg rest">
              ⟳ <span className="rw">Rested</span>
            </span>
          )}
          {chips.map((ch) => (
            <span key={ch.text} className={`tg ${ch.tone ?? ''}`}>
              {ch.text}
            </span>
          ))}
          {p.acting && chips.length === 0 && <span className="tg opp">{p.acting}</span>}
        </span>
      )}
      {p.children}
    </button>
  );
}

/** Our own card back, or the player's own image if they picked one in Settings (art/cardBacks.ts). */
export function CardBack({ style, className = '' }: { style?: CSSProperties; className?: string }) {
  return <span className={`back ${className}`} style={style} aria-hidden="true" />;
}
