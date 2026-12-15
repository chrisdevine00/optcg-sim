/**
 * The sealed pack's look (follow-up slice G1, owner 2026-12-14). Blender renders the pack and its
 * tear (`tools/pack/render-pack.py`) into one sprite sheet per skin: frame 0 is the closed pack,
 * the last frame the opened one, side by side.
 *
 * - `op18` is the official OP-18 pack art from Bandai's product page, shipped as an exception the
 *   owner approved on 2026-12-15 (CLAUDE.md lists the exceptions). This is the shipped skin.
 * - `plain` is our own drawing, with the set and pack number written on it; it stays for a set
 *   without official pack art. In the dev server `?pack=plain` shows it.
 */
export type PackSkin = 'plain' | 'op18';

const SHIPPED: PackSkin = 'op18';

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
