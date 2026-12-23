/**
 * A friend game, whole: give it the server, this player's token and the game's id, and it connects,
 * waits, shows the game and its end. Import it with `import()`, so that nothing of it is loaded by anyone
 * who does not play with friends:
 *
 *   const FriendGame = lazy(() => import('./friends/FriendGame.tsx'));
 *   <FriendGame url={FRIENDS_URL} token={token} stamp={{ engine: ENGINE_VERSION, data: __DATA_VERSION__ }}
 *     gameId={id} onRematch={(next) => navigate(`/friends/game/${next}`)} onLeave={() => navigate('/friends')} />
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Game } from '../play/game/Game.tsx';
import { FriendBanner } from './FriendBanner.tsx';
import { FriendLink, type FriendLinkOptions } from './friend-link.ts';
import type { FriendController } from './friend-controller.ts';
import './friend-game.css';

export interface FriendGameProps extends Pick<
  FriendLinkOptions,
  'url' | 'token' | 'stamp' | 'gameId' | 'onRematch'
> {
  /** The player leaves this screen. The game goes on, and `gameId` opens it again. */
  onLeave: () => void;
  /**
   * The game is over, for whatever reason: once for each time this screen is opened. The record is
   * `ctl.session.exportRecord()`. Not called for a game this device never saw a position of.
   */
  onOver?: (ctl: FriendController, link: FriendLink) => void;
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
  onRematch,
  onLeave,
  onOver,
}: FriendGameProps) {
  const [height, setHeight] = useState(0);
  const [link] = useState(() => new FriendLink({ url, token, stamp, gameId, onRematch }));
  // What the page does with it can change between renders; the connection stays.
  useEffect(() => {
    link.handOnTo(onRematch);
  }, [link, onRematch]);
  useEffect(() => {
    link.open();
    return () => link.close();
  }, [link]);
  useSyncExternalStore(link.subscribe, link.getVersion);

  const { ctl, banner } = link;
  const over = !!link.session?.over;
  const overRef = useRef(onOver);
  useEffect(() => {
    overRef.current = onOver;
  });
  useEffect(() => {
    if (over && ctl) overRef.current?.(ctl, link);
  }, [over, ctl, link]);

  if (!ctl)
    return (
      <main className="friend-wait" id="main">
        <h1>Friend game</h1>
        <FriendBanner banner={banner} />
        <button type="button" className="btn" onClick={onLeave}>
          Leave
        </button>
      </main>
    );
  return (
    <div className="friend-game" data-slow={link.slow || undefined}>
      <Game
        ctl={ctl}
        onHome={onLeave}
        onNewGame={onLeave}
        onRematch={() => link.askRematch()}
        friendSlot={{ node: <FriendBanner banner={banner} onHeight={setHeight} />, height }}
      />
    </div>
  );
}
