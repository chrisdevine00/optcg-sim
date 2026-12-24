/**
 * Whether a game shows its key hints: the last input decides, not the device, since an iPad can have
 * a keyboard. It is one attribute on the page, which play.css reads:
 *  - none: shown;
 *  - `off`: gone, before any was shown (a touch screen);
 *  - `kept`: a finger came down while they were shown. They go but keep their room, so that no button
 *    moves under it.
 */
const set = (state: 'off' | 'kept' | null) => {
  const root = document.documentElement;
  if (state) root.dataset.keyHints = state;
  else delete root.dataset.keyHints;
};

if (typeof window !== 'undefined' && window.matchMedia) {
  if (window.matchMedia('(pointer: coarse)').matches) set('off');
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'mouse' && !document.documentElement.dataset.keyHints) set('kept');
    },
    true,
  );
  // As a mouse moves, not as it presses: a button may take another place to make room for its hint.
  window.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && set(null), true);
  window.addEventListener(
    'keydown',
    (e) => {
      // (A field on a tablet has the screen's own keyboard.)
      if (!(e.target as Element | null)?.closest?.('input, textarea, select')) set(null);
    },
    true,
  );
}
