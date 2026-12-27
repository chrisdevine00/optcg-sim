/**
 * The rail (board.md §1, §3.1, §3.11): header, the disclaimer notice (the board's footer
 * equivalent, C15) and the always-visible event log. The decision panel is rendered by the game
 * first in the DOM so Tab reaches it right after the hand (accessibility.md §3.1).
 */
import { Icon } from '../../art/Icon.tsx';
import { useLayoutEffect, useRef, useState } from 'react';
import { tag, type LogLine, type Names } from '../game/text.ts';
import { Arrows, spokenArrows } from '../arrows.tsx';

export const DISCLAIMER_SHORT =
  'Unofficial fan tool. Not affiliated with or endorsed by Bandai, Shueisha or Toei Animation.';
export const DISCLAIMER =
  DISCLAIMER_SHORT +
  ' One Piece and all card names, text and art belong to their respective owners.';

export function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen?.().catch(() => undefined);
}

/** The game's chips: rewound, and a practice puzzle's state. */
export function GameChips({
  rewound,
  puzzle,
}: {
  rewound: boolean;
  /** A lethal puzzle from a review flag: its chip text ("Practice", "Solved"). */
  puzzle?: string | null | undefined;
}) {
  return (
    <>
      {rewound && (
        <span
          className="chip outline"
          title="This game was rewound: it won’t count in your win rate"
        >
          Rewound
        </span>
      )}
      {puzzle && (
        <span
          className="chip outline"
          data-testid="puzzle-chip"
          title="A lethal puzzle cut from your game: win this turn. Home goes back to the review."
        >
          {puzzle}
        </span>
      )}
    </>
  );
}

export function RailHeader({
  top,
  height,
  noticeH,
  turnChip,
  myTurn,
  onMenu,
  menuOpen,
  onHome,
  rewound,
  puzzle,
}: {
  top: number;
  height: number;
  noticeH: number;
  turnChip: string;
  myTurn: boolean;
  onMenu: (button: HTMLElement) => void;
  menuOpen: boolean;
  onHome: () => void;
  rewound: boolean;
  puzzle?: string | null;
}) {
  return (
    <div className="rail-top" style={{ top, height: height + noticeH }}>
      <div className="rail-head" style={{ height }}>
        <span className={`chip turn-chip ${myTurn ? 'you' : 'opp'}`}>{turnChip}</span>
        <GameChips rewound={rewound} puzzle={puzzle} />
        <span className="spacer" />
        <button
          type="button"
          className="iconbtn"
          aria-label="Game menu"
          title="Game menu"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={(e) => onMenu(e.currentTarget)}
        >
          <Icon name="dots" size={20} />
        </button>
        <button
          type="button"
          className="iconbtn"
          aria-label="Fullscreen"
          title="Fullscreen"
          onClick={toggleFullscreen}
        >
          ⤢
        </button>
        <button
          type="button"
          className="iconbtn"
          aria-label="Leave the game (Home)"
          title="Leave the game (Home)"
          onClick={onHome}
        >
          ⌂
        </button>
      </div>
      <p className="rail-notice" style={{ height: noticeH }}>
        <span aria-hidden="true">{DISCLAIMER_SHORT}</span>
        <button type="button" className="info" aria-label={DISCLAIMER} title={DISCLAIMER}>
          ⓘ
        </button>
      </p>
    </div>
  );
}

/** Minimizes a section of the side panel to its title bar, or opens it again. */
export function SectionButton({
  name,
  open,
  onClick,
}: {
  name: string;
  open: boolean;
  onClick: () => void;
}) {
  const words = `${open ? 'Minimize' : 'Open'} the ${name}`;
  return (
    <button
      type="button"
      className="sec-btn"
      aria-expanded={open}
      aria-label={words}
      title={words}
      onClick={onClick}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path
          d={open ? 'M3 6l5 5 5-5' : 'M6 3l5 5-5 5'}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
    </button>
  );
}

export function GameLog({
  top,
  height,
  section = null,
  lines,
  names,
  ticker,
  onLink,
  onRewindTo,
  canRewind,
  hasWhy,
  onWhy,
}: {
  top: number;
  height: number;
  /** As a section of the side panel, which the mat does not have. `minimized`: its title bar only. */
  section?: { minimized: boolean; onMinimize: () => void; onRemove: () => void } | null;
  lines: LogLine[];
  names: Names;
  ticker: boolean;
  onLink: (card: string | null) => void;
  onRewindTo: (index: number) => void;
  canRewind: boolean;
  /** Does the AI move starting at this index have an explanation (flows F10)? */
  hasWhy?: (index: number) => boolean;
  onWhy?: (index: number) => void;
}) {
  const minimized = !!section?.minimized;
  const ref = useRef<HTMLDivElement>(null);
  const [follow, setFollow] = useState(true);
  const [seen, setSeen] = useState(lines.length);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && (follow || ticker)) el.scrollTop = el.scrollHeight;
  }, [lines.length, follow, ticker, height, minimized]);
  const fresh = follow ? 0 : Math.max(0, lines.length - seen);
  if (height <= 0) return null;
  const shown = ticker ? lines.slice(-3) : lines;
  return (
    <section
      className={`log ${ticker ? 'ticker' : ''}`}
      style={{ top, height }}
      aria-label="Event log"
    >
      {(!ticker || minimized) && (
        <div className="log-head">
          <h2>Event log {!minimized && <span className="subtle">newest at bottom</span>}</h2>
          {section && (
            <>
              <SectionButton name="event log" open={!minimized} onClick={section.onMinimize} />
              <button
                type="button"
                className="sec-btn"
                aria-label="Remove the event log"
                title="Remove the event log (the game menu brings it back)"
                onClick={section.onRemove}
              >
                ✕
              </button>
            </>
          )}
        </div>
      )}
      <div
        ref={ref}
        className="log-list"
        hidden={minimized}
        role="log"
        aria-live="off"
        aria-label="Game log"
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
          if (follow && !atEnd) setSeen(lines.length);
          setFollow(atEnd);
        }}
      >
        <ol className="log-ol">
          {shown.map((l, i) => {
            // One "Why?" per AI move, on its first line (flows F10; board.md §3.11).
            const why =
              !ticker &&
              l.kind === 'move' &&
              !names.hotseat &&
              l.actor !== null &&
              l.actor !== names.me &&
              !l.auto &&
              shown.findIndex((x) => x.kind === 'move' && x.index === l.index) === i &&
              !!hasWhy?.(l.index);
            return l.kind === 'turn' ? (
              <li key={i} className="log-turn">
                <Arrows text={l.text} />
              </li>
            ) : (
              <li key={i} className={`log-row ${l.auto ? 'auto' : ''}`}>
                {l.actor && (
                  <span className={`chip actor ${l.actor === names.me ? 'you' : 'opp'}`}>
                    {tag(names, l.actor)}
                  </span>
                )}
                <span
                  className="log-text"
                  onPointerEnter={() => onLink(l.cards[0] ?? null)}
                  onPointerLeave={() => onLink(null)}
                >
                  <Arrows text={l.text} />
                </span>
                {canRewind && !ticker && l.actor === names.me && !l.auto && (
                  <button
                    type="button"
                    className="log-rw"
                    title="Rewind to before this move"
                    aria-label={`Rewind to before: ${spokenArrows(l.text)}`}
                    onClick={() => onRewindTo(l.index)}
                  >
                    ⟲
                  </button>
                )}
                {why && (
                  <button
                    type="button"
                    className="log-why"
                    aria-label={`Why? ${spokenArrows(l.text)}`}
                    onClick={() => onWhy?.(l.index)}
                  >
                    Why?
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {!minimized && !follow && fresh > 0 && (
        <button
          type="button"
          className="chip log-new"
          onClick={() => {
            setFollow(true);
          }}
        >
          ↓ {fresh} new
        </button>
      )}
    </section>
  );
}
