import type { Rect } from '../board/layout.ts';
import type { MatRects } from '../board/matLayout.ts';

/**
 * The mat's card preview: on the side of the bar its card is not on, at the end away from it (a phone
 * has room for one end only), and clear of Watch's open drawer.
 */
export function matDock({ page, bar }: MatRects, card: DOMRect | null, drawer = false): Rect {
  const w = Math.min(320, page.w - 16);
  const right = !drawer && (!card || card.x + card.width / 2 < page.x + page.w / 2);
  const under = !!card && card.y + card.height / 2 < bar.y;
  const y = under ? bar.y + bar.h + 6 : page.y + 8;
  return {
    x: right ? page.x + page.w - w - 8 : page.x + 8,
    y,
    w,
    h: (under ? page.y + page.h - 8 : bar.y - 6) - y,
  };
}
