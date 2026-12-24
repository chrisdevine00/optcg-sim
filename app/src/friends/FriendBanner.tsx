/**
 * What the two connections of a friend game have to say, in one line with at most two buttons: who is
 * waited for, that the connection is lost, or that the other player asks to rewind (`FriendLink.banner`).
 * On the game screen it has the coach's place in the side panel, between the log and the decision, so it
 * covers neither the board nor the decision panel. In playmat mode, which has no side panel, it floats at
 * the midline (mat/MatNotes.tsx).
 */
import { useLayoutEffect, useRef } from 'react';
import type { Banner } from './friend-link.ts';

export function FriendBanner({
  banner,
  onHeight,
}: {
  banner: Banner | null;
  /** Its height, when that changes: the side panel makes room. */
  onHeight?: (height: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !onHeight) return;
    const seen = new ResizeObserver(() => onHeight(el.offsetHeight));
    seen.observe(el);
    return () => seen.disconnect();
  }, [onHeight]);
  return (
    // Always there, so that a screen reader hears what appears in it.
    <div ref={ref} className="friend-banner" data-empty={banner ? undefined : ''}>
      <p role="status">{banner?.text}</p>
      {banner && banner.buttons.length > 0 && (
        <div className="friend-buttons">
          {banner.buttons.map((b) => (
            <button
              key={b.label}
              type="button"
              className={`btn ${b.primary ? 'primary' : ''}`}
              onClick={b.run}
            >
              {b.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
