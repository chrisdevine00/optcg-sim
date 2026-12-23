/**
 * A friend game, whole: give it the server, this player's token and the game's id, and it connects, asks
 * for a deck if the game has not begun, shows the game and its end. All of it is one connection. Only
 * `FriendGamePage` imports it, which is loaded with `import()`, so nothing of it reaches anyone who does
 * not play with friends.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Game } from '../play/game/Game.tsx';
import { FriendBanner } from './FriendBanner.tsx';
import { FriendLink, type FriendLinkOptions } from './friend-link.ts';
import type { FriendController } from './friend-controller.ts';
import type { SentDeck } from './membership.ts';
import './friend-game.css';

export interface FriendGameProps extends Pick<
  FriendLinkOptions,
  'url' | 'token' | 'stamp' | 'gameId' | 'rival' | 'started'
> {
  /** The deck this device sent before, to be sent again. */
  deck?: SentDeck | undefined;
  /** The deck pick, while there is one to make: it calls `link.sendDeck`. */
  pick?: (link: FriendLink) => ReactNode;
  /** The game is there: from now on it is `started`. */
  onStarted?: () => void;
  /** One of the two called the game off before it started. */
  onCancelled?: (by: 'me' | 'them') => void;
  /** Both players asked for a rematch: the new game's id. */
  onRematch: (gameId: string, link: FriendLink) => void;
  /** The player leaves this screen. The game goes on, and `gameId` opens it again. */
  onLeave: (link: FriendLink) => void;
  /**
   * The game is over, for whatever reason: once for each time this screen is opened. The record is
   * `ctl.session.exportRecord()`. Not called for a game this device never saw a position of.
   */
  onOver?: (ctl: FriendController, link: FriendLink) => void;
  /** "Review this game" on the result screen. */
  onReview?: (() => void) | undefined;
  /** The review, in place of the board. The connection stays. */
  review?: ReactNode;
}

/** Another game is another screen: nothing of the last one may stay. */
export default function FriendGame(props: FriendGameProps) {
  return <FriendGameScreen key={props.gameId} {...props} />;
}

function FriendGameScreen({
  url,
  token,
  stamp,
  gameId,
  rival,
  started,
  deck,
  pick,
  onRematch,
  onStarted,
  onLeave,
  onCancelled,
  onOver,
  onReview,
  review,
}: FriendGameProps) {
  const [height, setHeight] = useState(0);
  const [link] = useState(() => {
    const made: FriendLink = new FriendLink({
      url,
      token,
      stamp,
      gameId,
      rival,
      started,
      onRematch: (id) => onRematch(id, made),
    });
    if (deck && !started) made.sendDeck(deck.deck, deck.pool);
    return made;
  });
  // What the page does with it can change between renders; the connection stays.
  useEffect(() => {
    link.handOnTo((id) => onRematch(id, link));
  }, [link, onRematch]);
  useEffect(() => {
    link.open();
    return () => link.close();
  }, [link]);
  useSyncExternalStore(link.subscribe, link.getVersion);

  const { ctl, banner, cancelled, choosing } = link;
  const over = !!link.session?.over;
  const overRef = useRef(onOver);
  useEffect(() => {
    overRef.current = onOver;
  });
  useEffect(() => {
    if (over && ctl) overRef.current?.(ctl, link);
  }, [over, ctl, link]);

  const startedRef = useRef(onStarted);
  useEffect(() => {
    startedRef.current = onStarted;
  });
  useEffect(() => {
    if (ctl) startedRef.current?.();
  }, [ctl]);

  const cancelledRef = useRef(onCancelled);
  useEffect(() => {
    cancelledRef.current = onCancelled;
  });
  useEffect(() => {
    if (cancelled) cancelledRef.current?.(cancelled);
  }, [cancelled]);
  // The button that was pressed is gone with the list: the keyboard goes on from the heading.
  const title = useRef<HTMLHeadingElement>(null);
  const chose = useRef(false);
  useEffect(() => {
    if (chose.current && !choosing && document.activeElement === document.body)
      title.current?.focus();
    chose.current = choosing;
  }, [choosing]);

  const leave = () => onLeave(link);
  if (review) return review;
  if (!ctl)
    return (
      <main className="friend-wait" id="main" data-choosing={choosing || undefined}>
        <h1 id="page-title" tabIndex={-1} ref={title}>
          Friend game
        </h1>
        <FriendBanner banner={banner} />
        <div className="friend-wait-ctl">
          {link.waitsForDecks && (
            <button
              type="button"
              className="btn"
              aria-disabled={link.socket.status !== 'open' || undefined}
              onClick={() => link.endGame()}
            >
              Cancel game
            </button>
          )}
          <button type="button" className="btn" onClick={leave}>
            Leave
          </button>
        </div>
        {choosing && pick?.(link)}
      </main>
    );
  return (
    <div className="friend-game" data-slow={link.slow || undefined}>
      <Game
        ctl={ctl}
        onHome={leave}
        onNewGame={leave}
        onReview={onReview}
        onRematch={() => link.askRematch()}
        friendSlot={{ node: <FriendBanner banner={banner} onHeight={setHeight} />, height }}
      />
    </div>
  );
}
