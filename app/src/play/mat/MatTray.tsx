/**
 * The tray: cards laid out to be read or chosen (an opening hand, a search, a trash, the Life card of a
 * Trigger), over the opponent's side and just above the bar that asks about them. One row or two, as
 * large as fits; more than that turns pages with the arrows at its ends.
 */
import { useState, type ReactNode } from 'react';
import type { ViewCard } from '@optcg/engine';
import { Icon } from '../../art/Icon.tsx';
import { RATIO, type Layout, type Rect } from '../board/layout.ts';

export interface Tray {
  /** Another tray is another key: it starts at its first page. */
  key: string;
  label: string;
  cards: ViewCard[];
  /** Shown, and not to be chosen. */
  off?: ReadonlySet<string>;
  /** Its place in the order being made. */
  step?: ReadonlyMap<string, number>;
  /** Cards that lie on each other (a trash's copies). */
  copies?: ReadonlyMap<string, number>;
}

export interface TrayPlan {
  size: { w: number; h: number };
  cols: number;
  rows: number;
  pages: number;
  box: Rect;
}

const GAP = 10;
const PAD = 14;
const ARROW = 44;

/** As large as `n` cards can be in `area`: in one row or two, and on pages when they would be small. */
export function trayPlan(area: Rect, n: number, phone: boolean): TrayPlan {
  const gap = phone ? 6 : GAP;
  const pad = phone ? 10 : PAD;
  const least = phone ? 72 : 118;
  const most = phone ? 150 : 210;
  let best = { w: 0, cols: 1, rows: 1, pages: 1 };
  for (const rows of [1, 2]) {
    const byH = (area.h - 2 * pad - (rows - 1) * gap) / rows / RATIO;
    const cols = Math.max(1, Math.ceil(n / rows));
    const w = Math.min(most, byH, (area.w - 2 * pad - (cols - 1) * gap) / cols);
    if (w > best.w + 2) best = { w, cols, rows, pages: 1 };
  }
  if (best.w < least) {
    // Two rows of cards that can be read, and the rest on other pages.
    const byH = (area.h - 2 * pad - gap) / 2 / RATIO;
    const inner = area.w - 2 * pad - 2 * ARROW;
    const w = Math.min(Math.max(least, Math.min(byH, most * 0.8)), byH);
    const cols = Math.max(1, Math.floor((inner + gap) / (w + gap)));
    best = { w, cols, rows: 2, pages: Math.ceil(n / (2 * cols)) };
  }
  const w = Math.floor(best.w);
  const h = Math.round(w * RATIO);
  const paged = best.pages > 1;
  const bw = paged ? area.w : Math.min(area.w, best.cols * w + (best.cols - 1) * gap + 2 * pad);
  const bh = best.rows * h + (best.rows - 1) * gap + 2 * pad;
  return {
    size: { w, h },
    cols: best.cols,
    rows: best.rows,
    pages: best.pages,
    box: { x: area.x + (area.w - bw) / 2, y: area.y + area.h - bh, w: bw, h: bh },
  };
}

export function MatTray({
  tray,
  L,
  card,
}: {
  tray: Tray;
  L: Layout;
  /** Draws one card at its place on the board. */
  card: (c: ViewCard, at: Rect, size: { w: number; h: number }, i: number) => ReactNode;
}) {
  const [at, setAt] = useState({ key: tray.key, page: 0 });
  const phone = L.mat!.shape === 'phone';
  const plan = trayPlan(L.mat!.tray, tray.cards.length, phone);
  const page = Math.min(at.key === tray.key ? at.page : 0, plan.pages - 1);
  const { size, cols, rows, box } = plan;
  const gap = phone ? 6 : GAP;
  const pad = phone ? 10 : PAD;
  const per = cols * rows;
  const shown = tray.cards.slice(page * per, (page + 1) * per);
  const turn = (by: number) => setAt({ key: tray.key, page: page + by });
  const inRow = (r: number) => Math.min(cols, shown.length - r * cols);
  return (
    <div className="zone spread mat-tray" role="group" aria-label={tray.label} data-zone="spread">
      <div
        className="tray-back"
        style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
        aria-hidden="true"
      />
      {shown.map((c, i) => {
        const r = Math.floor(i / cols);
        const n = inRow(r);
        const w = n * size.w + (n - 1) * gap;
        return card(
          c,
          {
            x: box.x + box.w / 2 - w / 2 + (i % cols) * (size.w + gap),
            y: box.y + pad + r * (size.h + gap),
            ...size,
          },
          size,
          page * per + i,
        );
      })}
      {plan.pages > 1 && (
        <>
          <button
            type="button"
            className="tray-turn"
            style={{ left: box.x, top: box.y + box.h / 2 - 22 }}
            aria-label="Previous page"
            disabled={page === 0}
            onClick={() => turn(-1)}
          >
            <Icon name="left" size={22} />
          </button>
          <button
            type="button"
            className="tray-turn"
            style={{ left: box.x + box.w - ARROW, top: box.y + box.h / 2 - 22 }}
            aria-label="Next page"
            disabled={page === plan.pages - 1}
            onClick={() => turn(1)}
          >
            <Icon name="right" size={22} />
          </button>
          <span className="tray-page num" style={{ left: box.x + box.w - 12, top: box.y + 6 }}>
            <span className="sr-only">Page </span>
            {page + 1} / {plan.pages}
          </span>
        </>
      )}
    </div>
  );
}
