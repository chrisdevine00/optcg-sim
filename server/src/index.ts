/**
 * The friend-play Worker (`optcg-friends`): one Worker, two SQLite-backed Durable Object classes.
 * `GroupRoom` is the one private group (empty here; a later task fills it in); `GameRoom` is one
 * game (game-room.ts). The server runs the same engine the app does (docs/adr/0017-friend-play-server.md).
 */
import { DurableObject } from 'cloudflare:workers';
import { ENGINE_VERSION } from '@optcg/engine';
import { ready } from './cards.ts';
import { GameRoom, openGame } from './game-room.ts';

export { GameRoom };

export interface Env {
  GROUP: DurableObjectNamespace<GroupRoom>;
  GAME: DurableObjectNamespace<GameRoom>;
  /** The group's secret (a Cloudflare secret; never in the repository). */
  GROUP_SECRET: string;
  /** The cards and scripts version this build was deployed with. */
  DATA_VERSION: string;
}

export class GroupRoom extends DurableObject<Env> {}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/') {
      await ready;
      return Response.json({ engine: ENGINE_VERSION, data: env.DATA_VERSION });
    }
    const game = /^\/game\/([^/]+)$/.exec(url.pathname);
    if (game && request.method === 'GET') return openGame(env, game[1]!, request);
    return new Response('Not found', { status: 404 });
  },
} satisfies ExportedHandler<Env>;
