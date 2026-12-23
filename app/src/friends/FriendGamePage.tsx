/**
 * `/friends/game/:id`: the deck pick, then the game (`FriendGame`), over one connection. What is agreed and
 * sent before the start is kept on the device, so a reload comes back to the same place.
 */
import { ENGINE_VERSION } from '@optcg/engine';
import { navigate } from '../router.tsx';
import { DeckPick } from './DeckPick.tsx';
import FriendGame from './FriendGame.tsx';
import { keepGroup, type AgreedGame, type Group } from './membership.ts';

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
  const { rival, format } = game;
  const keep = (next: AgreedGame) => keepGroup(group.secret, { game: next });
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
        const { deck: _deck, ...rest } = game;
        if (current && !game.started) keep({ ...rest, started: true });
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
      onRematch={(id) => {
        // The same two, in the same format. It is told again whenever the last game is opened.
        if (group.game?.id !== id)
          keep({ id, ...(rival === undefined ? {} : { rival }), ...(format ? { format } : {}) });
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
