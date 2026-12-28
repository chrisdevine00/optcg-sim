/**
 * A friend game, whole: give it the server, this player's token and the game's id, and it connects, asks
 * for a deck if the game has not begun, shows the game and its end. All of it is one connection. Only
 * `FriendGamePage` imports it, which is loaded with `import()`, so nothing of it reaches anyone who does
 * not play with friends.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { PlayerId } from '@optcg/engine';
import { Game } from '../play/game/Game.tsx';
import { loadMatAhead } from '../play/mat/loadMat.ts';
import { FriendBanner } from './FriendBanner.tsx';
import { FriendLink, type FriendLinkOptions } from './friend-link.ts';
import type { SentDeck } from './membership.ts';
import './friend-game.css';

loadMatAhead();

export interface FriendGameProps extends Pick<
  FriendLinkOptions,
  'url' | 'token' | 'stamp' | 'gameId' | 'rival' | 'seat' | 'started'
> {
  /** The deck this device sent before, to be sent again. */
  deck?: SentDeck | undefined;
  /** The deck pick, while there is one to make: it calls `link.sendDeck`. */
  pick?: (link: FriendLink) => ReactNode;
  /** A position of the game is there: the first one, and the first of each turn after it. */
  onSeen?: (seat: PlayerId, turn: number) => void;
  /** One of the two called the game off before it started. */
  onCancelled?: (by: 'me' | 'them') => void;
  /** Both players asked for a rematch: the new game's id. */
  onRematch: (gameId: string, link: FriendLink) => void;
  /** The player leaves this screen. The game goes on, and `gameId` opens it again. */
  onLeave: () => void;
  /** This screen goes, by whatever way inside the app. The connection is still open. */
  onGone?: (link: FriendLink) => void;
  /** The game is over, for whatever reason (`link.over`): once for each time this screen is opened. */
  onOver?: (link: FriendLink) => void;
  /** There is nothing to come back for: the server no longer has the game, or not for this device. */
  onClosed?: () => void;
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
  seat: knownSeat,
  started,
  deck,
  pick,
  onRematch,
  onSeen,
  onLeave,
  onCancelled,
  onGone,
  onOver,
  onClosed,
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
      seat: knownSeat,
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
  const goneRef = useRef(onGone);
  useEffect(() => {
    goneRef.current = onGone;
  });
  useEffect(() => {
    link.open();
    return () => {
      goneRef.current?.(link);
      link.close();
    };
  }, [link]);
  useSyncExternalStore(link.subscribe, link.getVersion);

  const { ctl, banner, cancelled, choosing } = link;
  // Every friend game opens with the dice: they load while the decks are picked.
  const willRoll = link.waitsForDecks || !!ctl?.opening();
  useEffect(() => {
    if (willRoll)
      void import('../play/dice/Dice.tsx').then((m) => m.loadDiceAhead()).catch(() => undefined);
  }, [willRoll]);
  const over = !!link.over;
  const overRef = useRef(onOver);
  useEffect(() => {
    overRef.current = onOver;
  });
  useEffect(() => {
    if (over) overRef.current?.(link);
  }, [over, link]);

  const { gone } = link;
  const closedRef = useRef(onClosed);
  useEffect(() => {
    closedRef.current = onClosed;
  });
  useEffect(() => {
    if (gone) closedRef.current?.();
  }, [gone]);

  const seenRef = useRef(onSeen);
  useEffect(() => {
    seenRef.current = onSeen;
  });
  const seat = link.session?.seat;
  const turn = ctl?.view().turn.number;
  useEffect(() => {
    if (seat && turn !== undefined) seenRef.current?.(seat, turn);
  }, [seat, turn]);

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
          <button type="button" className="btn" onClick={onLeave}>
            Leave
          </button>
          {onReview && (
            <button type="button" className="btn" onClick={onReview}>
              Review this game
            </button>
          )}
        </div>
        {choosing && pick?.(link)}
      </main>
    );
  return (
    <div className="friend-game" data-slow={link.slow || undefined}>
      <Game
        ctl={ctl}
        onHome={onLeave}
        onNewGame={onLeave}
        onReview={onReview}
        onRematch={() => link.askRematch()}
        playmat
        friendSlot={{
          node: <FriendBanner banner={banner} onHeight={setHeight} />,
          height,
          text: banner?.text ?? '',
          closed: gone,
        }}
      />
    </div>
  );
}
