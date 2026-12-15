/**
 * The sealed pack's look (follow-up slice G1, owner 2026-12-14). Blender renders the pack and its
 * tear (`tools/pack/render-pack.py`) into one sprite sheet per skin: frame 0 is the closed pack,
 * the last frame the opened one, side by side.
 *
 * - `plain` is our own drawing and ships.
 * - `op18` is the official OP-18 pack art. It ships only once the owner approves it (CLAUDE.md
 *   lists the shipped exceptions); until then its files stay out of git (.gitignore) and it can be
 *   seen in the dev server with `?pack=op18`. On approval: commit `app/public/pack/op18-*`, drop
 *   the ignore line, set SHIPPED to 'op18' and add the exception to CLAUDE.md.
 */
export type PackSkin = 'plain' | 'op18';

const SHIPPED: PackSkin = 'plain';

export function packSkin(): PackSkin {
  if (import.meta.env.DEV && typeof location !== 'undefined') {
    const asked = new URLSearchParams(location.search).get('pack');
    if (asked === 'op18' || asked === 'plain') return asked;
  }
  return SHIPPED;
}

export const packSheet = (skin: PackSkin) => `${import.meta.env.BASE_URL}pack/${skin}-sheet.webp`;

/** Frames in the sheet: the closed pack, then the tear. */
export const TEAR_FRAMES = 19;
/** One frame, and where the pack sits in it, in the render's pixels. */
export const FRAME = { w: 560, h: 760 };
export const PACK_BOX = { x: 128, y: 130, w: 304, h: 506 };
