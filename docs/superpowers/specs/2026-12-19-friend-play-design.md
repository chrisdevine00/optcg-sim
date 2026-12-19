# Friend play: design (2026-12-19)

## Intent

The owner wants to play this simulator against a few select friends, live, each at their own home.
In the owner's words: "we'd be at our respective homes and be able to go to the site, find each other
online somehow, select or build a deck and start a game."

Today every game runs on one device: against the AI, or hotseat with two people sharing a screen.
Friend play adds a second kind of opponent: a person somewhere else, through a small server.

Success: the owner opens the site on their Mac or iPad, sees which friends are online, challenges one,
both pick decks, and a full game plays to the end with neither able to see the other's hidden cards.
It costs nothing to run.

## Goals

- A private group for the owner and their friends, reached by one secret link.
- See who in the group is online, challenge someone, and accept or decline a challenge.
- Each player picks any deck of their own, built or imported in the deck builder, or a sealed deck.
- Play a full game live, with the rules running on the server. Each player sees only what the rules
  let them see.
- A dropped player (closed tab, sleeping iPad, lost Wi-Fi) can come back to the same game.
- Rematch with one button.
- Both players keep the game in their History.
- Works across devices: Mac against iPad, and so on.

## Non-goals (first version)

- Chat of any kind. No spectators.
- A turn timer. A slow player is waited for, not timed out (see Waiting).
- Accounts, passwords, email, matchmaking with strangers, rankings.
- More than one group, or an in-app way to manage groups.
- A custom domain. The site stays at its GitHub Pages address.

## Anti-goals (a failure even if it works)

- A player can learn hidden information (the opponent's hand, either deck's order, face-down Life)
  from the page, the network traffic or developer tools during a game.
- A monthly bill, or a server the owner has to look after.
- Rules logic outside `engine/`, or a second copy of the rules on the server. The server runs the same
  engine package the app uses.
- Hints or the coach helping either player during a friend game.

## Decided with the owner

- **Private group, approach B from the brainstorm.** One permanent secret link for the group, which
  can be reset if it leaks. Members pick a display name. They see who is online and challenge each
  other. A game link exists as a shortcut back into a game in progress.
- **Hints and the coach are off** in friend games for both players.
- **Rewind only if both agree.** One player asks, and the other accepts or declines.
- **Any deck, including sealed.**
- **History for both.** During the game each player sees only their own view. When the game ends, the
  server sends both players the full game record, and each device saves it as History saves games
  today, so replay and the after-game review work unchanged. The opponent's deck and hands become
  visible only after the game is over (owner, 2026-12-19).
- **No timer.** When it is someone's turn and they are idle or disconnected, the other player sees
  "Waiting for <name>…". After a while they get the choice to keep waiting or end the game.
- **No chat, no spectators** in the first version.
- **Rematch button.** **Mixed devices** are fine.
- **Approach A for the server: the server runs the game** (below), on the owner's existing Cloudflare
  account, free plan.

## Approaches considered (how the game is hosted)

1. **A. The server runs the game (chosen).** A Cloudflare Durable Object holds the full game state,
   runs the engine, and sends each player only their projected view and their legal actions.
   Nobody can peek. Reconnecting is easy because the game lives on the server.
   The one doubt was the free plan's CPU limit. A trial on the owner's account settled it
   (`spike/cf-trial` branch, `spikes/cf-trial/FINDINGS.md`): 45 games and 8,004 moves with no
   errors; CPU per move was 1 ms typical and 81 ms at most; single messages of up to 678 ms were
   allowed; 176 wake-up rebuilds all worked; the bundle with every card and script is 720 KB gzip
   against 3 MB; startup is 163 to 256 ms against 1 s.
2. **B. Both browsers run the game; the server relays moves.** The simplest, and certainly free, but
   each browser holds the full shuffle, so a friend with developer tools can see your hand. Rejected
   by the anti-goal.
3. **C. One player's browser hosts.** The host could peek, and the game stops when the host's device
   sleeps. Rejected.

Also rejected earlier: Supabase's free tier (pauses after a week idle) and peer-to-peer WebRTC (some
home networks need a paid relay).

## Constraints

- **PROMPT.md is overridden for this feature, at the owner's request.** PROMPT.md says "Do not add
  accounts, servers, databases…" and lists "Online multiplayer… or any server" as a version-1
  non-goal. Record the override in `docs/DECISIONS.md` and as a PLAN amendment. Still no accounts,
  analytics, ads or payments.
- **Free plan only.** Workers Free with SQLite-backed Durable Objects. Use the WebSocket hibernation
  API (`ctx.acceptWebSocket`, `webSocketMessage`), so each message is its own invocation and an idle
  game costs nothing. Load cards and scripts at module scope so startup pays for them, not a move.
  If a daily free limit is ever reached, Cloudflare refuses requests until the next day; it never
  bills. The app shows a plain message when the server refuses.
- **The app stays a static site on GitHub Pages**, and everything that isn't friend play keeps
  working with no server. Friend play is the only feature that needs the network.
- **The rules stay in `engine/`.** The server imports `@optcg/engine` and `@optcg/cards` from this
  repository. The client never receives the full state during a game: only `project(state, me)`, the
  legal actions for that view, and the events projected for that player (`projectEvents`).
- **Same build on both ends.** The server and the site must run the same engine, cards and scripts
  version. Deploy both from the same commit in CI. A client from another build is refused with
  "Update to play", and the app's existing update prompt handles it.
- **No Bandai art on the server**, as everywhere. The server handles card ids and text only.
- **Privacy.** The server stores display names, the group's member list, and games in progress, and
  nothing else. No IP logging beyond Cloudflare's defaults. A finished game is deleted from the server
  once both players have saved it, or after 7 days.
- **Bundle.** Friend play's client code loads lazily, so the Play route's budget (217 KB gzip)
  doesn't grow.

## How it works (the decided parts)

- **The group.** One Durable Object holds the group: its members' display names and who is online.
  The secret goes in the link's fragment (after `#`), so it never reaches GitHub's servers. The site
  sends it to the server when connecting.
- **Joining.** The first visit through the link asks for a display name, which is kept on that device.
  Names are unique within the group.
- **Challenging.** A member picks an online friend and a format (Standard, Extra Regulation or
  Sealed). The friend accepts or declines. Each then picks one of their own decks that is legal in
  that format, and the server checks it with the engine's deck validation.
- **The game.** One Durable Object per game, as in the trial. It creates the game from a server-chosen
  seed and both decks, applies each move after checking it against `legalActions`, saves the move list,
  and sends each player their view. A woken game rebuilds from its saved setup and move list.
- **Playing.** The game screen works as it does today, driven by the server's views instead of a local
  session. The client sends actions; the server answers with the new view or a refusal.
- **Rewind.** A player asks; the other sees "<name> asks to rewind to <point>" and accepts or
  declines. An accepted rewind is kept in the record as today (rewound games are marked and left out
  of win rate).
- **Waiting.** "Waiting for <name>…" shows whenever it is the other player's decision. If they are
  disconnected, it says so. After a few minutes the waiting player may end the game; an ended game is
  saved as unfinished, not as a win or loss.
- **Rematch.** At the end both see Rematch. When both press it, a new game starts with the same decks
  and a new seed.
- **History.** When the game ends, the server sends each player the full record (setup, both decks,
  every action, rewind marks), and each device saves it with the existing game saver.

## Decided by Claude (the owner may overrule)

These answer the builder check's questions; each is a call the owner can change while reviewing.

- **Who a member is.** Joining issues a random member token kept on that device. A name belongs to
  the tokens that claimed it. Joining with a name already in the group, from a new device (the
  owner's iPad after their Mac), adds that device to the name. The group secret is the trust
  boundary: anyone with the link is a trusted friend, so taking over a name isn't guarded against.
  Seats in a game are bound to member tokens, so a game link opens the game only for its two players.
  Resetting the group secret drops every member token and ends games in progress; members rejoin
  through the new link.
- **Online.** "Online" means the site is open with a live connection to the group. Use the
  hibernation API's automatic ping replies (`setWebSocketAutoResponse`), which don't wake the Durable
  Object, and no app-level heartbeats. A member drops off the list when their connection closes, and
  after a short grace period when a sleeping iPad freezes it.
- **Decks.** A deck goes to the server when the game starts, as the record already requires. The
  opponent sees the Leader (it's on the board) but not the deck's name or list during the game.
  Validation is the engine's deck validation for the chosen format (`engine/src/deck.ts`); the client
  carries no format rules of its own.
- **Sealed.** A player brings a sealed deck from their own sealed event on their device. The server
  checks the sealed deck rules (40 cards, an event Leader) but can't check that the cards came from
  that player's packs. Among trusted friends that's acceptable. Opening packs together on the server is
  a possible later feature, not this one.
- **Same build.** The handshake compares the engine, cards and scripts versions (the same values a
  game record stores). Any deploy of the site that changes them also deploys the server, in the same
  workflow after the Pages deploy. A failed server deploy never blocks the Pages deploy, because the
  site must work without the server. A client on a different build is refused with "Update to play";
  mid-game, both players see "Update to keep playing", and the game resumes after they reload, provided
  its record still replays.
- **Rewind.** A rewind goes back to the asking player's own last decision, as Rewind does today, so
  the request never names anything the asker can't see. The server keeps the undone branch in its
  record, as `RewindMark` does.
- **History tags.** A friend game is saved with a new mode, `friend`, and the friend's display name
  instead of an AI tier. It is left out of the AI win rate and the Train statistics.

## Left to the builder

- The message protocol, its shapes and names.
- How the game screen is split between a local session and a remote one (`app/src/session/session.ts`
  is the starting point; `seats` gains a remote kind), and which existing features need the full state
  and must work from the view instead (battle previews: `previewFromView` exists).
- How the secret link is created and reset: a Cloudflare secret, reset with one documented command,
  is fine for the first version.
- Reconnect details, and the exact wait before "end the game" is offered.
- The CI job that deploys the server. The owner will create a Cloudflare API token and add it to the
  repository's GitHub secrets themselves; no one else handles the token.
- Tests: a local Durable Object test harness (Miniflare or `wrangler dev`), the existing hidden-
  information leak property test run against what the server sends, and a two-browser end-to-end game.
- What happens to a game in progress when a new build deploys: rebuild it if its record still replays,
  otherwise end it with a plain message.

## For the owner

No open questions. The one raised by the builder check (what History saves) is answered above.
