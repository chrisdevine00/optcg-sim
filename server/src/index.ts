/**
 * The friend-play Worker (`optcg-friends`): one Worker, two SQLite-backed Durable Object classes.
 * `GroupRoom` is the one private group; `GameRoom` is one game. Both are empty here; later tasks
 * fill them in. The server runs the same engine the app does (docs/adr/0017-friend-play-server.md).
 */
import { DurableObject } from 'cloudflare:workers';
import { ENGINE_VERSION } from '@optcg/engine';
import { ready } from './cards.ts';

export interface Env {
  GROUP: DurableObjectNamespace<GroupRoom>;
  GAME: DurableObjectNamespace<GameRoom>;
  /** The group's secret (a Cloudflare secret; never in the repository). */
  GROUP_SECRET: string;
  /** The cards and scripts version this build was deployed with. */
  DATA_VERSION: string;
}

export class GroupRoom extends DurableObject<Env> {}

export class GameRoom extends DurableObject<Env> {}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/') {
      await ready;
      return Response.json({ engine: ENGINE_VERSION, data: env.DATA_VERSION });
    }
    return new Response('Not found', { status: 404 });
  },
} satisfies ExportedHandler<Env>;
