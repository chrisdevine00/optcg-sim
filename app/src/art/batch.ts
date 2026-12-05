/** How long image results are held so the ones that arrive together are applied together. */
export const ART_BATCH_MS = 100;

/**
 * Collects callbacks and runs them together, in the order they came, one window after the first.
 * Run in one task, the React state changes they make are one render (and one style pass, layout
 * and paint) instead of one each.
 */
export function createBatcher(ms: number): (run: () => void) => void {
  const waiting: (() => void)[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (run) => {
    waiting.push(run);
    timer ??= setTimeout(() => {
      timer = undefined;
      // A callback that queues another starts the next window; it does not join this one.
      for (const next of waiting.splice(0)) next();
    }, ms);
  };
}

/**
 * Applies an image result (loaded, failed). A screen of the card browser is about 100 scans that
 * finish one by one; applied one by one, each is its own frame, and each of those frames waits for
 * the compositor, which is busy drawing the scans that came before. Order is kept, so the last
 * result for a face still wins.
 */
export const applyArtResult = createBatcher(ART_BATCH_MS);
