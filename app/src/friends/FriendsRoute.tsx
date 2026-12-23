/**
 * `/friends`: the group this device is in, or how to get into one; and `/friends/game/:id`, a game with
 * someone in it. The only pages that talk to the friends server, and only while they are open.
 */
import {
  lazy,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from 'react';
import type { ChallengeFormat, Member } from '../../../server/src/protocol.ts';
import { Link, navigate } from '../router.tsx';
import { FRIENDS_URL } from './config.ts';
import { FormatChoice } from './FormatChoice.tsx';
import { aGame, ELSEWHERE, FORMATS, Lobby, type Challenge } from './lobby.ts';
import {
  groupNow,
  isKept,
  joinOffered,
  linkIn,
  offered,
  openLink,
  refuseOffered,
  seatLost,
  subscribeGroup,
  takeLink,
  type AgreedGame,
  type Group,
} from './membership.ts';
import { reload } from './reload.ts';
import './friends.css';

const FriendGamePage = lazy(() => import('./FriendGamePage.tsx'));

const NOT_NOW = "Friend play isn't available right now. Try again later.";
const BAD_LINK = "This group link doesn't work. Ask the person who shared it for a new one.";

/** What the game page has to say to the lobby it goes back to. */
let news: string | null = null;

export default function FriendsRoute({ path, url = FRIENDS_URL }: { path: string; url?: string }) {
  const group = useSyncExternalStore(subscribeGroup, groupNow, groupNow);
  const gameId = /^\/friends\/game\/(.+)$/.exec(path)?.[1];
  useEffect(() => {
    document.title = `${gameId === undefined ? 'Friends' : 'Friend game'} · OPTCG Sim`;
  }, [gameId]);

  if (gameId === undefined) return <FriendsPage url={url} group={group} />;
  if (url === '' || group?.token === undefined)
    return (
      <Page title="Friend game">
        <p className="lede">{url === '' ? NOT_NOW : 'Join the group first to play this game.'}</p>
        <p>
          <Link to="/friends">Go to Friends</Link>
        </p>
      </Page>
    );
  return (
    <FriendGamePage
      // Another game is another screen: nothing of the last one may stay.
      key={gameId}
      url={url}
      group={group}
      token={group.token}
      gameId={gameId}
      onLeave={(text) => {
        news = text ?? null;
        navigate('/friends');
      }}
    />
  );
}

function Page({ title = 'Friends', children }: { title?: string; children: ReactNode }) {
  return (
    <main className="page friends" id="main" aria-labelledby="page-title">
      <h1 id="page-title" tabIndex={-1}>
        {title}
      </h1>
      {children}
    </main>
  );
}

function FriendsPage({ url, group }: { url: string; group: Group | null }) {
  const offer = useSyncExternalStore(subscribeGroup, offered, offered);
  /** The name in the last group, for the next one. */
  const [lastName, setLastName] = useState('');
  // A link opened in this tab while the page is open changes only the part after `#`. It may have come
  // while the page was loading, too.
  useEffect(() => {
    takeLink();
    window.addEventListener('hashchange', takeLink);
    return () => window.removeEventListener('hashchange', takeLink);
  }, []);

  if (url === '')
    return (
      <Page>
        <p className="lede">{NOT_NOW}</p>
      </Page>
    );
  const open = (secret: string) => {
    if (group?.name) setLastName(group.name);
    openLink(secret);
  };
  if (offer !== null)
    return (
      <Page>
        <section className="friends-card" aria-labelledby="friends-other">
          <h2 id="friends-other">This link is for another group</h2>
          <p>
            You're in a group as {group?.name}. A device can be in one group at a time, so joining
            the new one takes this device out of the old one. To come back, you need its link.{' '}
            {seatLost()}
          </p>
          <p className="friends-btns">
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                if (group?.name) setLastName(group.name);
                joinOffered();
              }}
            >
              Join the new group
            </button>
            <button type="button" className="btn" onClick={refuseOffered}>
              Stay in my group
            </button>
          </p>
        </section>
      </Page>
    );
  if (!group)
    return (
      <Page>
        <p className="lede">
          Play live games against your friends, each on your own device. You need your group's link:
          ask someone who is in the group to send it to you, then open it on this device.
        </p>
        <PasteLink onLink={open} />
      </Page>
    );
  return (
    <GroupPage
      key={group.secret}
      url={url}
      secret={group.secret}
      lastName={group.name ?? lastName}
      onLink={open}
    />
  );
}

/** For an installed app, which has no address bar to open a link in. */
function PasteLink({ onLink, dead }: { onLink: (secret: string) => void; dead?: string }) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const id = useId();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const secret = linkIn(text);
    if (secret === null) setError("That isn't a group link. Copy the whole link and try again.");
    else if (secret === dead) setError("That is the link that doesn't work anymore.");
    else onLink(secret);
  };
  return (
    <form className="friends-form" onSubmit={submit}>
      <div className="field">
        <label htmlFor={id}>Paste a group link</label>
        <input
          id={id}
          className="input"
          type="text"
          name="group-link"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={text}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-error`}
          onChange={(e) => setText(e.target.value)}
        />
        <p className="friends-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      </div>
      <button type="submit" className="btn">
        Open the link
      </button>
    </form>
  );
}

function GroupPage({
  url,
  secret,
  lastName,
  onLink,
}: {
  url: string;
  secret: string;
  lastName: string;
  onLink: (secret: string) => void;
}) {
  const [lobby] = useState(
    () => new Lobby(url, secret, (id) => navigate(`/friends/game/${id}`), news),
  );
  useEffect(() => {
    news = null;
    lobby.open();
    return () => lobby.close();
  }, [lobby]);
  return <LobbyView lobby={lobby} secret={secret} lastName={lastName} onLink={onLink} />;
}

export function LobbyView({
  lobby,
  secret,
  lastName = '',
  onLink,
}: {
  lobby: Lobby;
  secret: string;
  lastName?: string;
  onLink: (secret: string) => void;
}) {
  useSyncExternalStore(lobby.subscribe, lobby.getVersion, lobby.getVersion);
  const { stage } = lobby;
  // The form goes when its name is sent, and comes back if it is refused. The keyboard goes along.
  const before = useRef(stage);
  useLayoutEffect(() => {
    const from = before.current;
    before.current = stage;
    if (from === stage || document.activeElement !== document.body) return;
    if (from === 'name') document.getElementById('page-title')?.focus({ preventScroll: true });
  }, [stage]);
  return (
    <Page>
      {/* Always there, so that a screen reader hears what appears in it. */}
      <div role="status">
        {stage === 'joining' && <p className="lede">Connecting…</p>}
        {stage === 'unavailable' && <p className="lede">{NOT_NOW}</p>}
        {stage === 'bad-link' && <p className="lede">{BAD_LINK}</p>}
        {stage === 'update' && <p className="lede">Update to play</p>}
        {stage === 'in' && !lobby.live && <p>Connection lost. Trying to reconnect…</p>}
        {stage === 'in' && lobby.ended && <p className="sr-only">{endedText(lobby.ended)}</p>}
        {lobby.notices.map((n) => (
          <p key={n} className="friends-notice">
            {n}
          </p>
        ))}
      </div>
      {(stage === 'name' || stage === 'in') && !isKept() && (
        <p className="notice warning-notice">
          This device can't remember the group. Keep the link: you need it each time you come here.{' '}
          {seatLost()}
        </p>
      )}
      {stage === 'unavailable' && <p className="muted">This page keeps trying.</p>}
      {stage === 'update' && (
        <button type="button" className="btn primary" onClick={reload}>
          Reload
        </button>
      )}
      {stage === 'bad-link' && <PasteLink onLink={onLink} dead={secret} />}
      {stage === 'name' && <NameForm lobby={lobby} lastName={lastName} />}
      {stage === 'in' && <Inside lobby={lobby} />}
    </Page>
  );
}

function NameForm({ lobby, lastName }: { lobby: Lobby; lastName: string }) {
  const [name, setName] = useState(lobby.typed ?? lastName);
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    // Sent and refused: back to where it was typed.
    if (lobby.typed !== null) field.current?.focus();
  }, [lobby]);
  return (
    <>
      <p className="lede">Choose the name your friends will see.</p>
      <form
        className="friends-form"
        onSubmit={(e) => {
          e.preventDefault();
          lobby.join(name);
        }}
      >
        <div className="field">
          <label htmlFor={id}>Your name</label>
          <input
            ref={field}
            id={id}
            className="input"
            type="text"
            name="friend-name"
            autoComplete="nickname"
            value={name}
            aria-invalid={lobby.nameError ? true : undefined}
            aria-describedby={`${id}-hint ${id}-error`}
            onChange={(e) => setName(e.target.value)}
          />
          <p className="friends-error" id={`${id}-error`} role="alert">
            {lobby.nameError}
          </p>
        </div>
        <button type="submit" className="btn primary">
          Join
        </button>
      </form>
      <p className="hint" id={`${id}-hint`}>
        1 to 20 characters. If you joined on another device, use the same name here.
      </p>
      <p className="muted friends-privacy">
        Friend play uses a server. It keeps your name, and your games until 7 days after they end.
        Everyone in the group sees your name and when you're online.
      </p>
    </>
  );
}

const endedText = ({ rival }: AgreedGame): string =>
  rival ? `Your game with ${rival} has ended.` : 'Your last game has ended.';

function Inside({ lobby }: { lobby: Lobby }) {
  const { game, ended, challenges, others } = lobby;
  // One link for both, so that the keyboard stays on it when the game ends.
  const back = game ?? ended;
  const [asking, setAsking] = useState<string | null>(null);
  /** Something was pressed that may be gone when its answer comes. */
  const pressed = useRef(false);
  const press = (act: () => void) => () => {
    pressed.current = true;
    act();
  };
  // Then the keyboard starts again at the top of the page, not of the document.
  useLayoutEffect(() => {
    if (!pressed.current || document.activeElement !== document.body) return;
    pressed.current = false;
    document.getElementById('page-title')?.focus({ preventScroll: true });
  });
  return (
    <>
      <p className="lede">
        You're in the group as <b>{lobby.me}</b>.
      </p>
      <p className="muted friends-small">
        The board needs a bigger screen than this one: play on a tablet or a computer.
      </p>
      <p className="sr-only" role="status">
        {lobby.spoken}
      </p>
      {back && (
        <div className="friends-card friends-row">
          <p>
            {back === ended
              ? endedText(back)
              : back.rival
                ? `Your game with ${back.rival} is still open.`
                : 'You have a game open.'}
          </p>
          <Link className="btn primary" to={`/friends/game/${back.id}`}>
            {back === ended ? 'See the result' : 'Return to game'}
          </Link>
        </div>
      )}
      {!game && lobby.playing && !lobby.notices.includes(ELSEWHERE) && (
        <p className="friends-card">You're playing a game on your other device.</p>
      )}
      {challenges.length > 0 && (
        <section aria-labelledby="friends-challenges">
          <h2 id="friends-challenges">Challenges</h2>
          <ul className="friends-list">
            {challenges.map((c) => (
              <ChallengeRow key={c.id} c={c} lobby={lobby} press={press} />
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="friends-people">
        <h2 id="friends-people">In the group</h2>
        {others.length === 0 ? (
          <p>Nobody else has joined yet. Send them the link you opened.</p>
        ) : (
          <ul className="friends-list">
            {others.map((m) => (
              <li key={m.name} className="friends-row" data-member={m.name}>
                <span className="friends-who">
                  <b>{m.name}</b> <Presence m={m} />
                </span>
                {lobby.canChallenge(m) && (
                  <button
                    type="button"
                    className="btn"
                    aria-label={`Challenge ${m.name}`}
                    onClick={() => setAsking(m.name)}
                  >
                    Challenge
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      {asking !== null && (
        <ChallengeDialog
          name={asking}
          onClose={() => setAsking(null)}
          onChallenge={(format) => press(() => lobby.challenge(asking, format))()}
        />
      )}
    </>
  );
}

function Presence({ m }: { m: Member }) {
  // First: whoever is in a game has the game open, not this page, and counts as offline.
  if (m.playing) return <span className="chip">Playing</span>;
  return m.online ? (
    <span className="chip success">Online</span>
  ) : (
    <span className="chip outline">Offline</span>
  );
}

function ChallengeRow({
  c,
  lobby,
  press,
}: {
  c: Challenge;
  lobby: Lobby;
  press: (act: () => void) => () => void;
}) {
  // Not `disabled`: that would drop the keyboard's place while the answer is on its way.
  const waits = c.sent !== null || !lobby.live || undefined;
  return (
    <li className="friends-row" data-challenge={c.who}>
      <span className="friends-who">
        {c.sent === 'accept'
          ? 'Starting the game…'
          : c.mine
            ? `Waiting for ${c.who} to answer…`
            : `${c.who} challenges you to ${aGame(c.format)}.`}
        {c.mine && <span className="subtle small"> {FORMATS[c.format]}</span>}
      </span>
      <span className="friends-btns">
        {c.mine ? (
          <button
            type="button"
            className="btn"
            aria-disabled={waits}
            aria-label={`Cancel your challenge to ${c.who}`}
            onClick={press(() => lobby.cancel(c.id))}
          >
            Cancel
          </button>
        ) : (
          <>
            <button
              type="button"
              className="btn primary"
              aria-disabled={waits}
              aria-label={`Accept ${c.who}'s challenge`}
              onClick={press(() => lobby.answer(c.id, true))}
            >
              Accept
            </button>
            <button
              type="button"
              className="btn"
              aria-disabled={waits}
              aria-label={`Decline ${c.who}'s challenge`}
              onClick={press(() => lobby.answer(c.id, false))}
            >
              Decline
            </button>
          </>
        )}
      </span>
    </li>
  );
}

function ChallengeDialog({
  name,
  onChallenge,
  onClose,
}: {
  name: string;
  onChallenge: (format: ChallengeFormat) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [format, setFormat] = useState<ChallengeFormat>('standard');
  useEffect(() => {
    // No close() on cleanup: StrictMode's second run would fire `close` and unmount the dialog.
    if (!ref.current!.open) ref.current!.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="friends-dialog"
      aria-labelledby="friends-challenge-title"
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          // Closed first, so that the focus is back on the page when the list changes.
          ref.current!.close();
          onChallenge(format);
        }}
      >
        <h2 id="friends-challenge-title">Challenge {name}</h2>
        <FormatChoice legend="Format" value={format} onChange={setFormat} />
        <p className="friends-btns">
          <button type="submit" className="btn primary">
            Challenge
          </button>
          <button type="button" className="btn" onClick={() => ref.current!.close()}>
            Cancel
          </button>
        </p>
      </form>
    </dialog>
  );
}
