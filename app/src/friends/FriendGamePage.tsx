/**
 * `/friends/game/:id`: the deck pick, then the game (`FriendGame`), over one connection. What is agreed and
 * sent before the start is kept on the device, so a reload comes back to the same place. A game that is over
 * is saved to History at once, and can be reviewed from here.
 */
import { lazy, Suspense, useEffect, useState } from 'react';
import { ENGINE_VERSION } from '@optcg/engine';
import { PROTOCOL } from '../../../server/src/protocol-number.ts';
import { navigate } from '../router.tsx';
import { DeckPick } from './DeckPick.tsx';
import FriendGame from './FriendGame.tsx';
import { keepGame, keepGroup, type AgreedGame, type Group } from './membership.ts';
import { useSavedGame } from './save-friend.ts';

const Saved = lazy(() =>
  import('../play/review/ReviewsRoute.tsx').then((m) => ({ default: m.Saved })),
);

const STAMP = { engine: ENGINE_VERSION, data: __DATA_VERSION__, protocol: PROTOCOL };

export default function FriendGamePage({
  url,
  group,
  token,
  gameId,
  onLeave,
}: {
  url: string;
  group: Group;
  token: string;
  gameId: string;
  /** Back to the lobby, which says `news`. */
  onLeave: (news?: string) => void;
}) {
  /** What is kept is about one game, and this can be an older one: the Back button leads to it. */
  const current = group.game?.id === gameId;
  const game: AgreedGame = current ? group.game! : { id: gameId };
  const { rival, format, deckName, seat, turn } = game;
  const keep = (next: AgreedGame) => keepGroup(group.secret, { game: next });
  const saved = useSavedGame(gameId, game);
  const [reviewing, setReviewing] = useState(false);
  // The review has a title of its own.
  useEffect(() => {
    if (!reviewing) document.title = 'Friend game · OPTCG Sim';
  }, [reviewing]);
  return (
    <FriendGame
      url={url}
      token={token}
      stamp={STAMP}
      gameId={gameId}
      rival={rival}
      seat={seat}
      deck={game.deck}
      started={game.started}
      onSeen={(p, n) => {
        if (game.started && seat === p && turn === n) return;
        const { deck } = game;
        keepGame(group.secret, gameId, {
          started: true,
          seat: p,
          turn: n,
          // The deck was for the start.
          ...(deck ? { deck: undefined, deckName: deck.name } : {}),
        });
      }}
      pick={(link) => (
        <DeckPick
          format={format}
          rival={rival ?? 'the other player'}
          refused={link.deckRefused}
          onPick={(deck) => {
            keep({ ...game, deck });
            link.sendDeck(deck.deck, deck.pool);
          }}
        />
      )}
      onGone={saved.leave}
      onOver={(link) => {
        // Not before, nor if it could be kept nowhere: Friends still leads to the result, while the server
        // has it.
        void saved.save(link).then((safe) => {
          if (safe) keepGame(group.secret, gameId, { seenEnd: true });
        });
      }}
      onClosed={() => keepGame(group.secret, gameId, null)}
      onReview={saved.id ? () => setReviewing(true) : undefined}
      review={
        reviewing &&
        saved.id && (
          <Suspense fallback={<main className="page" id="main" aria-busy="true" />}>
            <Saved id={saved.id} backLabel="Back to the board" onBack={() => setReviewing(false)} />
          </Suspense>
        )
      }
      onRematch={(id, link) => {
        // It can come with the end itself, when the last game is opened again.
        void saved.save(link);
        // The same two, in the same format. An older game tells of its rematch whenever it is opened: what
        // is kept of another game stays.
        if (current || !group.game)
          keep({
            id,
            ...(rival === undefined ? {} : { rival }),
            ...(format ? { format } : {}),
            // Unless they pick another one.
            ...(deckName ? { deckName } : {}),
          });
        navigate(`/friends/game/${id}`);
      }}
      onLeave={() => onLeave()}
      onCancelled={(by) => {
        if (by === 'them') onLeave(`${rival ?? 'The other player'} canceled the game.`);
        else
          onLeave(`You canceled ${rival === undefined ? 'the game' : `your game with ${rival}`}.`);
      }}
    />
  );
}
