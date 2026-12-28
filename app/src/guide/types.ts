/** Training's guide beside or above the mat: what `Game` needs to know of it. */
import type { ReactNode } from 'react';
import type { Rect } from '../play/board/layout.ts';
import type { Safe } from '../play/board/matLayout.ts';
import type { G } from '../play/game/ui.ts';

/**
 * `side`: a column at the right. `top`: a strip over a tablet held upright. `phone`: a strip with only
 * the instruction. `line`: one line, where a phone has room for no more.
 */
export type GuideShape = 'side' | 'top' | 'phone' | 'line';

export interface Placement {
  shape: GuideShape;
  /** Where the guide is, on the window. */
  rect: Rect;
  /** The window's insets with the guide's room added: the mat is laid out in what is left. */
  safe: Safe;
}

export interface Guide {
  place(w: number, h: number, safe: Safe): Placement;
  /** Show this card in the guide (the I key, the bar's card). */
  read(handle: string | null): void;
  /** `passing`: the card under the mouse or the keyboard's focus. */
  node(x: { g: G; at: Placement; passing: string | null }): ReactNode;
}
