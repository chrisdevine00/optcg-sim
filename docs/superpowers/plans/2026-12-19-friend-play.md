# Friend Play Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Two people at different homes play a live game in the browser through a small Cloudflare
server that runs the engine, with neither able to see the other's hidden cards, at no cost.

**Architecture:** A new `server/` workspace deploys one Cloudflare Worker with two Durable Object
classes: `GroupRoom` (the one private group: members, presence, challenges) and `GameRoom` (one per
game: holds the real `GameSession`, applies moves, sends each player only engine projections). The
app gains a `friend` game mode whose session is a `RemoteSession`: views, logs and events come from the
server; synchronous queries about the player's own moves (`whyNot`, `preview`, `simulate`) run on a
local mirror built from the player's search view with every hidden card replaced by a placeholder.

**Tech Stack:** TypeScript, Cloudflare Workers Free plan, SQLite-backed Durable Objects with the
WebSocket hibernation API, Wrangler 4, `@cloudflare/vitest-pool-workers`, React 19, Vitest,
Playwright.

**Spec:** `docs/superpowers/specs/2026-12-19-friend-play-design.md` (approved 2026-12-19). The trial
that settled the free plan is on branch `spike/cf-trial`, `spikes/cf-trial/` (read `FINDINGS.md`,
`src/worker.ts`, `src/core.ts`; it is throwaway, so port ideas, not files).

## Global Constraints

- Rules logic lives only in `engine/`. The server imports `@optcg/engine`, `@optcg/cards` and the pure
  `app/src/session/` module (no other app code); record that boundary in `docs/DECISIONS.md`.
- Nothing hidden from a player is ever sent to that player during a game: only `project`,
  `projectForSearch` and `projectEvents` output for that seat, plus server-computed metadata that the
  view already implies. The full record goes to both players only after the game is over.
- Workers Free only: hibernation API (`ctx.acceptWebSocket`, `webSocketMessage`,
  `setWebSocketAutoResponse`), SQLite-backed classes (`new_sqlite_classes`), cards and scripts loaded at
  module scope. No paid features, no other Cloudflare products.
- The static site keeps working with no server; only `/friends` needs the network. A refused or
  unreachable server shows a plain message on the friends pages and nowhere else.
- No accounts, email, analytics, ads or payments. The server stores display names, member tokens, the
  group's member list and games; a finished game is deleted once both players saved it, or after 7 days.
- Friend play's client code loads lazily: the Play route stays within its 217 KB gzip cap
  (`npm run check:bundle`).
- No chat, no spectators, no turn timer. Hints and the coach are off in friend games (the controller
  already turns the coach off for every mode but `ai`; keep it so).
- Never commit card art; the server handles card ids and text only.
- The owner creates the Cloudflare API token and adds it to GitHub secrets; no agent asks for, sees or
  stores it.
- Copy: American English; plain words. Exact strings this plan fixes are quoted where they appear.
- The app must build and run at every commit on `main`; the local gate per task is
  `npm run typecheck && npm run lint && npm test && npm run build`, plus `npm run test:server` once it
  exists.

## Review Focus

1. **A sleeping or dropped device comes back mid-game** (iPad lock, Wi-Fi drop, a deploy restarting the
   server): the client reconnects on its own, lands on the same decision, and no move is applied twice.
   Pinned in Task 3 (resend the same `intentId`) and Task 8 (reconnect).
2. **A stale or doubled move** (double tap, a move sent just after the opponent's move changed the
   decision): the server refuses it with `not-your-decision` or `stale`, the client resyncs to the
   server's view, and nothing else changes. Pinned in Task 3.
3. **Crossed requests** (both press Rematch, two friends challenge each other at once, a rewind asked
   while the other player is moving): exactly one game, one rematch, one rewind outcome. Pinned in
   Tasks 4 and 5.
4. **The server says no** (daily free limit reached, server down, wrong group link, link reset): the
   friends pages show the matching plain message, and every other page is unaffected. Pinned in Task 9.
5. **A new build mid-game**: the server answers an old client with `update-required`, the client
   shows "Update to keep playing", and after reload the game continues; a game whose record no longer
   replays ends with "This game ended because the site was updated." Pinned in Tasks 4 and 8.

## Models and effort

- Lead (this plan's executor): Opus 5.5, high effort.
- Implementers: Opus 5.5 for Tasks 3, 4, 6 and 7 (hidden information and the session seam); Sonnet 5.5
  high is fine for Tasks 1, 2, 5, 9, 10 and 11.
- Reviewers: Opus 5.5, xhigh, one per task plus one whole-branch review.

---

### Task 1: Decisions, the `server/` workspace, and a server that starts

**Files:**
- Modify: `docs/DECISIONS.md` (new top entry), `docs/PLAN.md` (amendment "A3 — Friend play"),
  `package.json` (workspace `server`, script `test:server`), `tsconfig.json` (include `server/src`,
  `server/test`), `vitest.config.ts` (root suite leaves `server/` out), `.gitignore`
  (`server/src/cards.gen.ts`, `server/.wrangler/`)
- Create: `docs/adr/0017-friend-play-server.md`, `server/package.json` (`@optcg/server`),
  `server/wrangler.jsonc`, `server/vitest.config.ts`, `server/tsconfig.json`,
  `server/scripts/gen-cards.ts`, `server/src/index.ts`, `server/src/cards.ts`,
  `server/test/start.test.ts`

**Interfaces:**
- Produces: Worker `optcg-friends` with bindings `GROUP: DurableObjectNamespace<GroupRoom>`,
  `GAME: DurableObjectNamespace<GameRoom>`, secret `GROUP_SECRET`, var `DATA_VERSION`.
  `server/src/cards.ts`: `export const ready: Promise<CardLookup>` (every card from the generated
  `SETS`, `loadAllScripts()` awaited), started at module scope. `GET /` answers
  `{ engine: ENGINE_VERSION, data: DATA_VERSION }` as JSON.
- The DECISIONS entry records: the owner's override of PROMPT.md line 77 and its version-1 non-goal
  "Online multiplayer… or any server" (2026-12-18/19, friend play only); Cloudflare Workers Free; the
  new dev dependencies (`wrangler`, `@cloudflare/workers-types`, `@cloudflare/vitest-pool-workers`);
  the server's import boundary (Global Constraints). The ADR carries the approaches and the trial's
  numbers from the spec.

- [ ] **Step 1: Write `server/test/start.test.ts`:** `it('answers its versions')`: fetch `/` through
  `SELF`, expect status 200 and `body.engine === ENGINE_VERSION`, `typeof body.data === 'string'`.
  `it('loads every card and script')`: `await ready`, expect `lookup('OP01-001')` defined and
  `SCRIPTED_IDS.size > 0` with every scripted id `scriptReady`.
- [ ] **Step 2: Run `npm run test:server`;** expect a failure (no worker yet).
- [ ] **Step 3: Implement** the workspace, `gen-cards.ts` (static imports of every
  `cards/data/sets/*.json`, as the spike's `gen-cards.mjs`; run by the workspace's `pretest` and
  `predeploy`), `cards.ts`, and `index.ts` with the `/` route and empty `GroupRoom`/`GameRoom` classes
  exported. `wrangler.jsonc`: `compatibility_date` today, migration tag `v1` with
  `new_sqlite_classes: ["GroupRoom", "GameRoom"]`, `observability.enabled: true`.
- [ ] **Step 4: Run `npm run test:server`;** expect PASS. Run `npx wrangler deploy --dry-run` in
  `server/`; expect a gzip size under 3,000 KiB.
- [ ] **Step 5: Run the local gate; commit** "server: friend-play workspace and decisions".

### Task 2: The protocol and the build stamp

**Files:**
- Create: `server/src/protocol.ts`, `scripts/data-version.ts`, `server/test/protocol.test.ts`,
  `app/test/data-version.test.ts`
- Modify: `app/vite.config.ts` (define `__DATA_VERSION__`), `server/package.json` (deploy passes
  `--var DATA_VERSION:<value>`)

**Interfaces:**
- Produces: `scripts/data-version.ts`: `dataVersion(): string`, the first 16 hex digits of a SHA-256
  over the sorted paths and contents of `cards/data/sets/*.json` and `cards/effects/**/*.ts`.
  `BuildStamp = { engine: string; data: string }`.
- `server/src/protocol.ts` (the app imports it with `import type` only):
  - Group, client to server: `{ t: 'join'; name: string; token?: string }`,
    `{ t: 'challenge'; to: string; format: 'standard' | 'extra' | 'sealed' }`,
    `{ t: 'answer'; challenge: string; accept: boolean }`, `{ t: 'withdraw'; challenge: string }`.
  - Group, server to client: `{ t: 'welcome'; token: string; me: string; members: Member[] }`,
    `{ t: 'members'; members: Member[] }`,
    `{ t: 'challenged'; challenge: string; from: string; format }`,
    `{ t: 'answered'; challenge: string; accept: boolean; game?: string }`,
    `{ t: 'refused'; code: RefusalCode; message: string }`.
    `Member = { name: string; online: boolean; playing: boolean }`.
  - Game, client to server: `{ t: 'hello'; token: string; stamp: BuildStamp }`,
    `{ t: 'deck'; deck: DeckSpec; pool?: CardId[] }`,
    `{ t: 'act'; action: Action; intentId: string; at: number }` (`at` = the action count the client
    acted on), `{ t: 'rewind-ask' }`, `{ t: 'rewind-answer'; accept: boolean }`, `{ t: 'end' }`,
    `{ t: 'rematch' }`, `{ t: 'saved' }`.
  - Game, server to client: `{ t: 'state'; seat: PlayerId; snapshot: SeatSnapshot }`,
    `{ t: 'waiting'; for: string; connected: boolean; since: number }`,
    `{ t: 'rewind-asked'; by: string }`, `{ t: 'rewind-answered'; accept: boolean }`,
    `{ t: 'over'; result: GameResult; reason: 'rules' | 'ended' | 'updated'; record: SessionRecord }`,
    `{ t: 'rematch-ready'; game: string }`, `{ t: 'refused'; code: RefusalCode; message: string }`.
  - `SeatSnapshot = { view: ProjectedView; search: SearchView; actionCount: number; decider:
    PlayerId | null; log: { moves: Move[]; events: GameEvent[][]; start: GameEvent[] }; slots:
    Record<PlayerId, number[]>; rewound: boolean; names: Record<PlayerId, string>; turns: { turn:
    number; player: PlayerId }[] }`, every field computed by the server's `GameSession` for that seat
    (`view`, `searchView`, `log`, `characterSlots`, `turns`).
  - `RefusalCode = 'bad-link' | 'bad-name' | 'not-a-player' | 'not-your-decision' | 'stale' |
    'illegal' | 'bad-deck' | 'busy' | 'update-required' | 'limit' | 'over'` (`busy`: the challenged
    member is offline or playing).
  - The four unions are exported as `GroupClientMsg`, `GroupServerMsg`, `GameClientMsg` and
    `GameServerMsg`.

- [ ] **Step 1: Write the tests:** `dataVersion()` is 16 hex digits and is stable across two calls;
  changing nothing gives the same value in Vite's define and in the deploy script (both import
  `dataVersion`). `protocol.test.ts`: `SeatSnapshot` built for p1 from a started `GameSession` contains
  no key named `state` at its top level and its `search` equals `session.searchView('p1')`.
- [ ] **Step 2: Run them;** expect failures.
- [ ] **Step 3: Implement** `data-version.ts`, the define, the deploy flag, `protocol.ts`, and
  `snapshotFor(session: GameSession, seat: PlayerId, names: Record<PlayerId, string>): SeatSnapshot`
  in `server/src/snapshot.ts`.
- [ ] **Step 4: Run the tests;** expect PASS.
- [ ] **Step 5: Gate; commit** "server: protocol and build stamp".

### Task 3: `GameRoom` plays a game

**Files:**
- Create: `server/src/game-room.ts`, `server/test/game-room.test.ts`
- Modify: `server/src/index.ts` (route `GET /game/:id` upgrades to the game's socket)

**Interfaces:**
- Consumes: `snapshotFor`, the protocol, `ready`, `GameSession` from `app/src/session/index.ts`.
- Produces: `GameRoom` storage keys `setup` (`{ seed: number; decks: Record<PlayerId, DeckSpec>;
  format?: 'sealed' }`), `seats` (`Record<PlayerId, { token: string; name: string }>`), `actions`,
  `intents` (the last 50 applied `intentId`s), `rewinds`, `group` (the group's hash), `createdAt`.
  An internal `POST /init` from `GroupRoom` sets `seats`, `group` and the format. The seed comes from
  `crypto.getRandomValues`. The game starts when both seats sent a legal `deck`
  (`deckIssues(deck, lookup, format, undefined, pool)` empty, else `refused` `bad-deck`).
  On wake the room rebuilds with `GameSession.fromRecord`.

- [ ] **Step 1: Write the tests** (two fake sockets through `SELF`):
  - `it('starts once both decks are legal and sends each seat its own snapshot')`.
  - `it('applies a legal act and sends both seats new snapshots')`.
  - `it('refuses an act from the seat that is not deciding')`: `refused` `not-your-decision`,
    no state change.
  - `it('refuses an act whose at is behind actionCount')`: `refused` `stale`, then a fresh `state`.
  - `it('ignores an intentId it already applied')`: the same `act` sent twice applies once (Review
    Focus 1 and 2).
  - `it('refuses a token that holds no seat')`: `not-a-player`.
  - `it('rebuilds after eviction')`: drop the instance (`runDurableObjectAlarm`/`evict` helper of the
    pool), reconnect, and get the same snapshot.
- [ ] **Step 2: Run;** expect failures.
- [ ] **Step 3: Implement `GameRoom`:** hello checks the token against `seats` and the stamp against
  `{ engine: ENGINE_VERSION, data: env.DATA_VERSION }` (mismatch: `refused` `update-required`); an
  `act` arrives in the seat's own handles and goes to `GameSession.apply(seat, action, intentId)`
  unchanged; after each applied move, send each connected seat its snapshot; tag each socket with its
  seat through `serializeAttachment`.
- [ ] **Step 4: Run;** expect PASS.
- [ ] **Step 5: Gate; commit** "server: GameRoom plays a game".

### Task 4: `GameRoom` waiting, rewind, ending, rematch and updates

**Files:**
- Modify: `server/src/game-room.ts`
- Test: `server/test/game-room-flow.test.ts`

**Interfaces:**
- Produces: `waiting` sent to the non-deciding seat whenever the decider is not connected or has not
  acted for 10 s, repeated on change. `end` is accepted only from a seat that has been waiting at least
  3 minutes (`WAIT_BEFORE_END_MS = 180_000`), and ends the game with `reason: 'ended'` and a draw-style
  result recorded as unfinished. Rewind: `rewind-ask` from seat A, `rewind-asked` to B; on accept, the
  server calls `session.backToLastDecision(A)` and both get new snapshots; one pending ask at a time; a
  new move by either seat cancels a pending ask (`rewind-answered` `accept: false`). Rematch: when both
  seats sent `rematch`, the room asks `GroupRoom` for a new game id with the same seats, format and
  decks, and sends `rematch-ready`. `over` carries `session.exportRecord()`. An alarm deletes storage 7
  days after `over`, or as soon as both seats sent `saved`. On wake, a record that fails
  `replayable` ends the game with `reason: 'updated'`.

- [ ] **Step 1: Write the tests:** waiting appears after a disconnect; `end` before 3 minutes is
  refused, after it ends the game with `reason: 'ended'`; rewind accepted, declined, and cancelled by a
  move (Review Focus 3); both pressing `rematch` in the same tick yields exactly one `rematch-ready`
  with the same id for both (Review Focus 3); `over` sends both seats a record whose `actions` replay
  to the final state; a stored record from an older engine version ends with `reason: 'updated'`
  (Review Focus 5); `saved` from both deletes storage.
- [ ] **Step 2: Run;** expect failures.
- [ ] **Step 3: Implement** the flows above. Use fake timers or an injected clock for the 10 s and
  3 minute thresholds.
- [ ] **Step 4: Run;** expect PASS.
- [ ] **Step 5: Gate; commit** "server: waiting, rewind, ending, rematch".

### Task 5: `GroupRoom`

**Files:**
- Create: `server/src/group-room.ts`, `server/test/group-room.test.ts`
- Modify: `server/src/index.ts` (route `GET /group?k=<secret>` upgrades; a wrong secret answers 403
  and the client shows `bad-link`)

**Interfaces:**
- Produces: the group's Durable Object id is `idFromName(sha256(GROUP_SECRET))`, so resetting the
  secret starts an empty group and every old token and game is unknown (old `GameRoom`s compare their
  stored `group` hash and refuse with `bad-link`). Storage: `members` (`Record<name, { tokens:
  string[] }>`), `challenges` (pending, with a 2-minute expiry). `join` with a new name creates the
  member; with an existing name and no token, or a token not on it, adds a new token to that name (the
  spec's decision: the link is the trust boundary). Names: 1 to 20 characters after trimming, unique
  case-insensitively. Presence: a member is `online` while one of their sockets is open;
  `setWebSocketAutoResponse` answers pings without waking the object; `playing` while a seat in an
  unfinished game. A `challenge` to an offline or playing member is refused. Two crossed challenges
  between the same pair resolve to one game: the later one is answered as an accept of the earlier.
  An accepted challenge creates the `GameRoom` (`POST /init`) and sends `answered` with `game` to both.

- [ ] **Step 1: Write the tests:** join; rejoin with the same token; a second device joining under an
  existing name is added to it, not refused; a 21-character or empty name is refused `bad-name`;
  presence on open and close; a challenge to an offline member is refused `busy`; crossed challenges
  make one game (Review Focus 3); a wrong secret gets 403; a different secret sees an empty group.
- [ ] **Step 2: Run;** expect failures.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run;** expect PASS.
- [ ] **Step 5: Gate; commit** "server: GroupRoom".

### Task 6: Nothing hidden leaves the server

**Files:**
- Create: `server/test/leaks.test.ts`, `server/test/random-games.test.ts`

**Interfaces:**
- Consumes: the property style of `engine/test/property/leaks.test.ts` (indistinguishability), and
  `engine/test/support/decks.ts` deck pairs.

- [ ] **Step 1: Write `leaks.test.ts`:** for 200 seeded positions, permute the cards hidden from p1
  inside the server's session, and assert every message the room would send p1 (`state`, `waiting`,
  `rewind-asked`, `refused`) is identical apart from card ids that a legitimate reveal shows, exactly as
  the engine's indistinguishability property states it. `over` is exempt by design.
- [ ] **Step 2: Write `random-games.test.ts`:** 30 full games (10 meta, 10 random Standard, 10 random
  Extra decks) played through two fake sockets choosing random legal actions from their own snapshots,
  every game reaching `over` with no `refused` message, and each final record replaying.
- [ ] **Step 3: Run;** fix any leak at its source (the server must send only projections).
- [ ] **Step 4: Run;** expect PASS.
- [ ] **Step 5: Gate; commit** "server: leak property and random games through the room".

### Task 7: `RemoteSession`, the client side of a game

**Files:**
- Create: `app/src/session/port.ts`, `app/src/friends/remote-session.ts`,
  `app/src/friends/mirror.ts`, `app/test/friends/remote-session.test.ts`
- Modify: `app/src/session/session.ts` (implements `SessionPort`; add
  `static mirror(cards: CardLookup, state: GameState): GameSession`), `app/src/session/index.ts`

**Interfaces:**
- Produces: `SessionPort`, the members of `GameSession` that `GameController` and `Game.tsx` use
  (list them from the current call sites: `view`, `actionCount`, `whyNot`, `decider`, `publicView`,
  `apply`, `version`, `exportRecord`, `characterSlots`, `subscribe`, `seed`, `searchView`, `canForward`,
  `actionsSince`, `translate`, `startEventsFor`, `simulate`, `rewound`, `rewindTo`, `rewindMove`,
  `publicLog`, `preview`, `pendingLifeCard`, `optionalCostPayable`, `log`, `initialLife`, `forward`,
  `eventsFrom`, `eventTypesFrom`, `backToLastDecision`, `autoSkip`, `turns`, `engineVersion`).
  `GameController.session` becomes `SessionPort`.
- `mirror.ts`: `mirrorFrom(search: SearchView, cards: CardLookup): GameState | null`, which calls
  `determinize` with every hidden card filled by the placeholder `MIRROR_FILL`, and returns null on
  `CannotDeterminize`. `MIRROR_FILL` is a Character with no effect text and no keywords, picked from
  the card data once and pinned by a test that checks it has neither.
- `RemoteSession implements SessionPort`: constructed with
  `(cards: CardLookup, seat: PlayerId, send: (msg: GameClientMsg) => void)`, and fed with
  `receive(msg: GameServerMsg): void`. Task 8's `GameSocket` wires `send` and `receive` to the network.
  Reads (`view`, `log`, `decider`, `actionCount`, `characterSlots`, `turns`, `rewound`, events) come
  from the latest `SeatSnapshot`. Queries on the seat's own moves (`whyNot`, `preview`, `simulate`,
  `optionalCostPayable`, `pendingLifeCard`) run on `GameSession.mirror(cards, mirrorFrom(...))`; with no
  mirror, `whyNot` answers from the snapshot's legal decision only, `preview` returns null, and
  `simulate` returns `{ ok: false, error: 'Preview unavailable' }`. `apply` sends `act` with the current
  `actionCount` as `at` and returns `{ ok: true }` (sent); a `refused` later emits a change carrying the
  message. `rewindTo`, `forward`, `rewindMove` are not available (`canForward` false); rewinding goes
  through `askRewind(): void`. Seat-only: asking for the other seat's view throws.

- [ ] **Step 1: Write the tests:** a `RemoteSession` fed snapshots from a server-side `GameSession`
  (no network) answers `view('p1')` equal to the server's; `whyNot` agrees with the server's `whyNot`
  for every own action in 50 seeded positions; `preview` agrees for own attacks; `view('p2')` throws;
  a `refused` `stale` triggers a resync request.
- [ ] **Step 2: Run;** expect failures.
- [ ] **Step 3: Implement** `port.ts`, `mirror.ts`, `GameSession.mirror` (a session with no record,
  for queries only), and `RemoteSession`.
- [ ] **Step 4: Run, plus the existing session and controller tests;** expect PASS (hotseat, AI and
  watch modes unchanged).
- [ ] **Step 5: Gate; commit** "app: RemoteSession and the session port".

### Task 8: The game screen in friend mode

**Files:**
- Modify: `app/src/play/game/controller.ts` (`GameConfig.mode` adds `'friend'`; `friend?: { socket:
  GameSocket; names: Record<PlayerId, string> }`), `app/src/play/game/Game.tsx`, `app/src/play/play.css`
- Create: `app/src/friends/game-socket.ts`, `app/src/friends/FriendBanner.tsx`,
  `app/test/friends/controller-friend.test.ts`

**Interfaces:**
- Consumes: `RemoteSession`, the protocol.
- Produces: `GameSocket` (`connect(url, token, stamp)`, `send(msg)`, `on(handler)`), which reconnects
  with backoff (1 s doubling to 30 s) and resends `hello`; after a reconnect it resends an unanswered
  `act` with the same `intentId` (Review Focus 1). In friend mode: no AI worker, no hint button, no coach,
  no local Rewind or Forward; the Rewind control sends `rewind-ask`. `FriendBanner` shows, by message:
  "Waiting for {name}…", "{name} is disconnected. Waiting for them to come back…", after 3 minutes a
  "Keep waiting" and an "End game" button; "{name} asks to rewind to your last decision." with "Allow"
  and "Decline" (shown to the other player); "Update to keep playing" with a reload button on
  `update-required`; "This game ended because the site was updated." on `reason: 'updated'`. At the
  end, the result screen offers "Rematch" (sends `rematch`; on `rematch-ready` opens the new game).

- [ ] **Step 1: Write the tests:** a controller in friend mode never starts an AI worker and reports
  the coach off; a `waiting` message shows the banner text; after a simulated socket drop and reconnect
  the pending `act` is resent once with the same `intentId`; `update-required` shows the update line.
- [ ] **Step 2: Run;** expect failures.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run, plus the full app suite;** expect PASS.
- [ ] **Step 5: Gate; commit** "app: friend mode on the game screen".

### Task 9: The friends pages

**Files:**
- Create: `app/src/friends/FriendsRoute.tsx`, `app/src/friends/group-socket.ts`,
  `app/src/friends/DeckPick.tsx`, `app/src/friends/friends.css`, `app/src/friends/config.ts`,
  `app/test/friends/friends-route.test.tsx`
- Modify: `app/src/routes/*` and `app/src/router.tsx` users (lazy route `/friends` and
  `/friends/game/:id`), `app/src/Header.tsx` (a "Friends" link only once this device has joined a
  group), `scripts/csp.ts` (`connect-src 'self' <server origin> <server ws origin>`), `.env` handling
  in `app/vite.config.ts`

**Interfaces:**
- Produces: `config.ts`: `FRIENDS_URL` from `import.meta.env.VITE_FRIENDS_URL` (the deployed Worker's
  `https://` origin; the build fails if it is missing in a production build, and the CSP reads the same
  value). The group link is `/friends#k=<secret>`; the secret and this device's token and name are kept
  in `localStorage` under `optcg.friends` once joined, and the fragment is removed from the address bar.
  The lobby lists members (online first), with "Challenge" beside each online member who isn't playing;
  the challenge dialog picks Standard, Extra Regulation or Sealed; the challenged member sees
  "{name} challenges you to a {format} game." with "Accept" and "Decline". Deck pick lists this
  device's saved decks legal in the format (`deckIssues` empty; sealed decks from the sealed store,
  sending the pool), and sends `deck`. Messages for refusals: `bad-link` "This group link doesn't work.
  Ask the person who shared it for a new one."; `limit` and unreachable "Friend play isn't available
  right now. Try again later."; `update-required` "Update to play" with a reload button.

- [ ] **Step 1: Write the tests:** with no stored group and no fragment the page explains how to get a
  link; with `#k=` it asks for a name and then shows the member list from a fake group socket; a
  refused `bad-link` and an unreachable server each show their message, and rendering `/play` with the
  server unreachable shows no friends message (Review Focus 4); the deck pick hides decks illegal in
  the chosen format; the CSP test (`app/test/csp.test.ts` or a new one) includes the friends origin in
  `connect-src`.
- [ ] **Step 2: Run;** expect failures.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run; `npm run check:bundle`;** expect PASS with the Play route unchanged.
- [ ] **Step 5: Gate; commit** "app: friends pages".

### Task 10: Saving friend games to History

**Files:**
- Modify: `app/src/play/save-game.ts` (`SaveSource.mode` adds `'friend'`; `opponentName?: string`),
  `app/src/store/types.ts` (`GameMeta.mode?: 'ai' | 'friend'`, `GameMeta.opponentName?: string`),
  `app/src/history/model.ts` and `History.tsx` (a friend row reads "vs {name}" in place of the AI tier),
  `app/src/train/model.ts`, `app/src/progress/derive.ts` (leave `mode: 'friend'` out of win rate and
  Train records)
- Test: `app/test/friends/save-friend.test.ts`

**Interfaces:**
- Consumes: the `over` message's `record`.
- Produces: on `over`, the controller saves `record` through `gameSaver` with `mode: 'friend'`, then
  sends `saved`. An `ended` game is saved with result `draw` and the tag `Unfinished`.

- [ ] **Step 1: Write the tests:** a friend game saves with `mode: 'friend'` and `opponentName`; its
  History row says "vs Sam"; it opens in replay and review like an AI game; the win rate and the Train
  records are unchanged by it; an ended game carries `Unfinished`.
- [ ] **Step 2: Run;** expect failures.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run;** expect PASS.
- [ ] **Step 5: Gate; commit** "app: friend games in History".

### Task 11: Deploying the server, and the owner's runbook

**Files:**
- Modify: `.github/workflows/deploy.yml` (job `server` after `verify`), `.github/workflows/ci.yml`
  (`npm run test:server` in the checks job)
- Create: `docs/runbooks/friend-play.md`
- Modify: `docs/STATUS.md`, `docs/BACKLOG.md`

**Interfaces:**
- Produces: job `server` runs only when the secret `CLOUDFLARE_API_TOKEN` exists (an `if` on a step
  output, so a missing secret skips the job and never fails the workflow) and deploys with
  `npm run deploy -w @optcg/server` using `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, passing
  `DATA_VERSION`. Its failure never blocks or rolls back the Pages deploy (it runs after `verify`, in its
  own job). The production build reads `VITE_FRIENDS_URL` from a repository variable.
- The runbook gives the owner's one-time steps in order: create a Cloudflare API token with the
  "Edit Cloudflare Workers" template; add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as
  repository secrets and `VITE_FRIENDS_URL` as a repository variable; set the group secret with
  `npx wrangler secret put GROUP_SECRET` in `server/` (a long random value); share
  `https://chrisdevine00.github.io/optcg-sim/friends#k=<that value>`. Then: resetting the link (put a
  new secret; everyone rejoins; games in progress end), what the free limits mean, and how to read the
  Worker's logs.

- [ ] **Step 1: Validate the workflow** with `actionlint` (or the repository's existing workflow
  check) and a `workflow_dispatch` dry run on a branch with the secret absent: the `server` job is
  skipped and the workflow succeeds.
- [ ] **Step 2: Write the runbook; update STATUS and BACKLOG.**
- [ ] **Step 3: Gate; commit** "ci: deploy the friends server; runbook".

### Task 12: Two browsers, one game

**Files:**
- Create: `app/e2e/friends.spec.ts`, `playwright.friends.config.ts` (starts `wrangler dev` for the
  server and the Vite preview with `VITE_FRIENDS_URL` pointing at it)

- [ ] **Step 1: Write the end-to-end test:** two browser contexts join the group by link as "Ana" and
  "Ben"; Ana challenges Ben to Standard; both pick decks; they play until the game ends (each context
  picks the first legal action its own screen offers, with a cap of 600 moves); both see the result;
  both History pages list the game; Ana's page never contains any of Ben's hand card names before the
  game ends. A second test closes Ben's context mid-game, reopens it, and the game continues at the same
  decision (Review Focus 1).
- [ ] **Step 2: Run** `npx playwright test -c playwright.friends.config.ts`; expect PASS.
- [ ] **Step 3: Whole-branch review** (Opus 5.5, xhigh), then the fixes.
- [ ] **Step 4: Owner check on real devices** once the owner has done the runbook's steps: a game
  between the owner's Mac and iPad on the live site, with screenshots.
- [ ] **Step 5: Gate; commit** "e2e: friend play"; push after the owner's yes.
