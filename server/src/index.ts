/**
 * The friend-play Worker (`optcg-friends`): one Worker, two SQLite-backed Durable Object classes.
 * `GroupRoom` is the one private group (group-room.ts); `GameRoom` is one game (game-room.ts). The
 * server runs the same engine the app does (docs/adr/0017-friend-play-server.md).
 */
import { ENGINE_VERSION } from '@optcg/engine';
import { ready } from './cards.ts';
import { GameRoom, openGame } from './game-room.ts';
import { GroupRoom, openGroup } from './group-room.ts';

export { GameRoom, GroupRoom };

export interface Env {
  GROUP: DurableObjectNamespace<GroupRoom>;
  GAME: DurableObjectNamespace<GameRoom>;
  /** The group's secret (a Cloudflare secret; never in the repository). */
  GROUP_SECRET: string;
  /** The cards and scripts version this build was deployed with. */
  DATA_VERSION: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/') {
      await ready;
      return Response.json({ engine: ENGINE_VERSION, data: env.DATA_VERSION });
    }
    if (url.pathname === '/group' && request.method === 'GET') return openGroup(env, url, request);
    const game = /^\/game\/([^/]+)$/.exec(url.pathname);
    if (game && request.method === 'GET') return openGame(env, game[1]!, request);
    return new Response('Not found', { status: 404 });
  },
} satisfies ExportedHandler<Env>;
