# ADR 0017: Friend play: a Cloudflare server that runs the engine

**Status:** Accepted, 2026-12-19 (owner decision; PLAN Amendment A3) · **Overrides:** PROMPT.md's "no servers" rule, for friend play only · **Relates to:** ADR 0003 (the engine), ADR 0004 (event-sourced records), ADR 0005 (hidden information)

## Context
The owner wants to play this simulator against a few friends, live, each at their own home: "we'd be at our respective homes and be able to go to the site, find each other online somehow, select or build a deck and start a game." Until now every game runs on one device, against the AI or hotseat. PROMPT.md forbids servers and lists "Online multiplayer… or any server" as a version-1 non-goal; the owner overrode both for this feature (DECISIONS 2026-12-22).

Three constraints decide the design. A player must not be able to learn hidden information (the opponent's hand, either deck's order, face-down Life) from the page, the network or developer tools (ADR 0005 already keeps full state out of the UI). There must be no second copy of the rules. And it must cost nothing and need no looking after.

## Decision
- **The server runs the game (approach A).** A Cloudflare Worker, `optcg-friends`, with two SQLite-backed Durable Object classes: `GroupRoom` (the one private group: members, presence, challenges) and `GameRoom` (one per game). A `GameRoom` holds the real `GameSession`, checks each move against `legalActions`, applies it, saves the move list, and sends each player only the engine's projections for their seat (`project`, `projectForSearch`, `projectEvents`). The full record goes to both players only after the game is over.
- **The same engine.** The server imports `@optcg/engine`, `@optcg/cards` and the pure `app/src/session/` module, and nothing else from the app. Cards and every effect script load at module scope, so startup pays for them. A woken game rebuilds from its saved setup and move list (ADR 0004).
- **Workers Free only.** The WebSocket hibernation API (`ctx.acceptWebSocket`, `webSocketMessage`, `setWebSocketAutoResponse`), so each message is its own invocation and an idle game costs nothing. If a daily free limit is reached, Cloudflare refuses requests until the next day and never bills; the app shows a plain message.
- **Same build on both ends.** A handshake compares the engine, cards and scripts versions; a client from another build is refused with "Update to play". The server deploys from the same commit as the site, after the Pages deploy, and a failed server deploy never blocks the site.
- **The site stays static.** Friend play's client code loads lazily; everything else works with no server. No accounts: a private group is one secret link (the secret sits in the URL fragment, so it never reaches GitHub's servers), members pick display names, and seats are bound to random member tokens.

## The trial
Before choosing, a throwaway trial ran the engine on the owner's Workers Free account (branch `spike/cf-trial`, `spikes/cf-trial/FINDINGS.md`):

| Measure | Result |
|---|---|
| Real moves on Cloudflare | 45 games, 8,004 moves, 0 errors; CPU per invocation (a tail sample of 685): median 1 ms, p99 16 ms, max 81 ms |
| CPU limit per message | Not 10 ms: single messages of 37, 138 and 678 ms CPU all succeeded |
| Wake-up rebuilds (rebuilt from the move list) | 176, all fine |
| Locally | 300 games, 52,770 moves: median 0.10 ms, p99 0.20 ms, max 9.4 ms; rebuild max 9.6 ms (a 414-move game) |
| Worker startup (all cards and scripts) | 163 to 256 ms against the 1 s limit |
| Bundle | 720 KB gzip against the free plan's 3 MB (all 64 set files and every script) |
| Saved move list per game | median 8.7 KB, max 21 KB |
| Round trip per move | median 55 ms, p99 91 ms |
| Usage | Live messages count 20:1 toward 100,000 requests a day; an evening of games is a tiny share |

## Alternatives rejected
- **B. Both browsers run the game and the server relays moves.** Simplest, and certainly free, but each browser holds the full shuffle, so a friend with developer tools can see your hand. Fails the hidden-information requirement.
- **C. One player's browser hosts the game.** The host could look, and the game stops when the host's device sleeps.
- **Supabase's free tier** (it pauses after a week idle) and **peer-to-peer WebRTC** (some home networks need a paid relay).
- **A paid plan or more Cloudflare products** (the owner wants no bill and no server to look after).

## Consequences
- The repository has a second deployable: `server/` (`@optcg/server`), with its own test suite (`npm run test:server`) that runs inside the Workers runtime. The root suite does not read it.
- Rules still live only in `engine/`. An engine or scripts change that alters a record's hash changes the build stamp, so a deploy also moves the server; a game in progress either replays under the new build or ends with a plain message.
- The server stores display names, member tokens, the group's member list and games in progress. A finished game is deleted once both players have saved it, or after 7 days. No IP logging beyond Cloudflare's defaults.
- Deploying needs a Cloudflare API token, which the owner creates and adds to the repository's GitHub secrets; no agent handles it.
- No chat, no spectators and no turn timer in the first version.
