/**
 * `/friends/game/:id`: the deck pick, then the game (`FriendGame`), over one connection. What is agreed and
 * sent before the start is kept on the device, so a reload comes back to the same place. A game that is over
 * is saved to History at once, and can be reviewed from here.
 */
import { lazy, Suspense, useEffect, useState } from 'react';
import { ENGINE_VERSION } from '@optcg/engine';
import { navigate } from '../router.tsx';
import { DeckPick } from './DeckPick.tsx';
import FriendGame from './FriendGame.tsx';
import { keepGroup, type AgreedGame, type Group } from './membership.ts';
import { useSavedGame } from './save-friend.ts';

const Saved = lazy(() =>
  import('../play/review/ReviewsRoute.tsx').then((m) => ({ default: m.Saved })),
);

const STAMP = { engine: ENGINE_VERSION, data: __DATA_VERSION__ };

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
  const { rival, format, deckName } = game;
  const keep = (next: AgreedGame) => keepGroup(group.secret, { game: next });
  const saved = useSavedGame(gameId, deckName);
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
      deck={game.deck}
      started={game.started}
      onStarted={() => {
        // The deck was for the start.
        const { deck, ...rest } = game;
        if (current && !game.started)
          keep({ ...rest, started: true, ...(deck ? { deckName: deck.name } : {}) });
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
      onOver={(_ctl, link) => saved.save(link)}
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
        saved.save(link);
        saved.leave(link);
        // The same two, in the same format. It is told again whenever the last game is opened.
        if (group.game?.id !== id)
          keep({
            id,
            ...(rival === undefined ? {} : { rival }),
            ...(format ? { format } : {}),
            // Unless they pick another one.
            ...(deckName ? { deckName } : {}),
          });
        navigate(`/friends/game/${id}`);
      }}
      onLeave={(link) => {
        saved.leave(link);
        onLeave();
      }}
      onCancelled={(by) => {
        if (by === 'them') onLeave(`${rival ?? 'The other player'} canceled the game.`);
        else
          onLeave(`You canceled ${rival === undefined ? 'the game' : `your game with ${rival}`}.`);
      }}
    />
  );
}
