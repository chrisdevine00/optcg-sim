import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { todayUtc } from '@optcg/cards';
import { previewLabel } from './preview-label.ts';
import { automation, type Automation, type Card } from '@optcg/cards';
import { SCRIPTED, SCRIPTED_ANY } from './scripts.ts';
import { CardFace, cardLabel } from '../art/index.ts';

/** Spoken with a tile's name: only what is worth hearing, never a claim for a card with no effect. */
const AUTO_NAME: Record<Automation, string> = {
  scripted: 'effect automated',
  'not-automated': 'effect not automated',
  vanilla: '',
  keywords: '',
};

const GAP_X = 16;
const GAP_Y = 16;
const PAD = 16;
const CAPTION = 20;
const OVERSCAN = 2;

/** Cards fill the width, edge to edge: seven across on a laptop, two on a phone. */
function layout(w: number): { side: number; cols: number; tileW: number } {
  // The page's own side margin (`.lib` in app.css).
  const side = Math.min(72, Math.max(16, window.innerWidth * 0.05));
  const inner = Math.max(100, w - side * 2);
  const least = inner < 560 ? 120 : 155;
  const cols = Math.max(1, Math.floor((inner + GAP_X) / (least + GAP_X)));
  return { side, cols, tileW: Math.floor((inner - GAP_X * (cols - 1)) / cols) };
}

interface Props {
  cards: Card[];
  active: number;
  onActive: (i: number) => void;
  onOpen: (card: Card, tile: HTMLElement) => void;
}

/**
 * Virtualized card grid: only the rows in view (plus a few) are in the DOM, so ~3,000 cards stay fast.
 * Keyboard (accessibility.md grid pattern): one tile is in the tab order; arrows, Home/End and
 * PageUp/PageDown move it; Enter or Space opens the inspector.
 */
export function ResultsGrid({ cards, active, onActive, onOpen }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 900, h: 600 });
  const [scrollTop, setScrollTop] = useState(0);
  const [focusWanted, setFocusWanted] = useState(false);
  // Art waits while the user scrolls fast, so passing tiles don't each hotlink an image (M1-25).
  const [scrolling, setScrolling] = useState(false);
  const idle = useRef<number | undefined>(undefined);
  const { side, cols, tileW } = layout(size.w);
  const tileH = Math.round((tileW * 88) / 63);
  const rowH = tileH + CAPTION + GAP_Y;
  const rows = Math.ceil(cards.length / cols);

  useLayoutEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const first = Math.max(0, Math.floor((scrollTop - PAD) / rowH) - OVERSCAN);
  const last = Math.min(rows - 1, Math.ceil((scrollTop + size.h) / rowH) + OVERSCAN);
  const activeRow = Math.floor(active / cols);

  const scrollToRow = useCallback(
    (row: number) => {
      const el = ref.current!;
      const top = PAD + row * rowH;
      if (top < el.scrollTop) el.scrollTop = top - PAD;
      else if (top + rowH > el.scrollTop + el.clientHeight)
        el.scrollTop = top + rowH - el.clientHeight;
    },
    [rowH],
  );

  useEffect(() => {
    if (!focusWanted) return;
    const tile = ref.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (tile) {
      tile.focus({ preventScroll: true });
      setFocusWanted(false);
    }
  }, [focusWanted, active, first, last]);

  const move = (to: number) => {
    const i = Math.max(0, Math.min(cards.length - 1, to));
    onActive(i);
    scrollToRow(Math.floor(i / cols));
    setFocusWanted(true);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (!target.dataset.index || cards.length === 0) return;
    const page = Math.max(1, Math.floor(size.h / rowH)) * cols;
    const keys: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      ArrowDown: active + cols,
      ArrowUp: active - cols,
      PageDown: active + page,
      PageUp: active - page,
      Home: e.ctrlKey ? 0 : active - (active % cols),
      End: e.ctrlKey
        ? cards.length - 1
        : Math.min(cards.length - 1, active - (active % cols) + cols - 1),
    };
    if (e.key in keys) {
      e.preventDefault();
      move(keys[e.key]!);
    }
  };

  const tiles: number[] = [];
  for (let r = first; r <= last; r++)
    for (let c = 0; c < cols; c++) if (r * cols + c < cards.length) tiles.push(r * cols + c);
  // The tile in the tab order is always rendered, even when scrolled out of view.
  if (cards.length && (activeRow < first || activeRow > last))
    tiles.push(Math.min(active, cards.length - 1));

  return (
    <div
      ref={ref}
      className="results"
      id="results"
      role="list"
      aria-label={`Cards, ${cards.length} results`}
      tabIndex={-1}
      onFocus={(e) => {
        // The skip link lands here; hand focus to the grid's tab stop.
        if (e.target === e.currentTarget)
          e.currentTarget.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
      }}
      onScroll={(e) => {
        setScrollTop(e.currentTarget.scrollTop);
        setScrolling(true);
        window.clearTimeout(idle.current);
        idle.current = window.setTimeout(() => setScrolling(false), 150);
      }}
      onKeyDown={onKeyDown}
      style={{ ['--card-w' as string]: `${tileW}px` }}
    >
      <div className="results-inner" style={{ height: PAD * 2 + rows * rowH - GAP_Y }}>
        {tiles.map((i) => {
          const card = cards[i]!;
          const r = Math.floor(i / cols);
          const c = i % cols;
          const extra = [
            card.verified ? 'in the meta decklists, verified' : '',
            SCRIPTED_ANY ? AUTO_NAME[automation(card, SCRIPTED)] : '',
          ].filter(Boolean);
          return (
            <div
              key={card.id}
              role="listitem"
              aria-setsize={cards.length}
              aria-posinset={i + 1}
              className="tile"
              style={{ top: PAD + r * rowH, left: side + c * (tileW + GAP_X), width: tileW }}
            >
              <button
                type="button"
                className="card-btn"
                data-index={i}
                tabIndex={i === active ? 0 : -1}
                title={card.name}
                aria-haspopup="dialog"
                onClick={(e) => {
                  onActive(i);
                  onOpen(card, e.currentTarget);
                }}
                onFocus={() => i !== active && onActive(i)}
              >
                {/* The name comes from this text, which starts with the visible card name (WCAG 2.5.3);
                    the drawn face is aria-hidden. */}
                <span className="sr-only">{cardLabel(card, extra)}</span>
                <CardFace card={card} tile load={!scrolling} />
              </button>
              <span className="tile-caption" aria-hidden="true">
                <span className="num">{card.id}</span>
                {previewLabel(card, todayUtc()) && <span>Preview</span>}
                {card.verified && (
                  <span className="tile-verified" title="Verified">
                    ✓
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
