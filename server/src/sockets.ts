/** What both rooms do with a WebSocket, whatever its messages say. */
import { SILENT_MS } from './timing.ts';

/** Kept on every socket through a sleep: when it opened or last sent a message. A room adds its own. */
export interface Attached {
  at: number;
}

export const isUpgrade = (request: Request): boolean =>
  request.headers.get('Upgrade')?.toLowerCase() === 'websocket';

/** The runtime answers a client's `ping` by itself: checking a connection never wakes the room. */
export function answerPings(ctx: DurableObjectState): void {
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
}

/** A socket that lives through the room's sleep, and the answer that opens it. */
export function acceptSocket(ctx: DurableObjectState): { ws: WebSocket; response: Response } {
  const { 0: client, 1: ws } = new WebSocketPair();
  ctx.acceptWebSocket(ws);
  attach(ws, { at: Date.now() });
  return { ws, response: new Response(null, { status: 101, webSocket: client }) };
}

export const attach = <T extends Attached>(ws: WebSocket, a: T): void => ws.serializeAttachment(a);
export const attached = <T extends Attached>(ws: WebSocket): T => ws.deserializeAttachment() as T;
/** The socket says something, so its client is there. */
export const heardNow = (ws: WebSocket): void => attach(ws, { ...attached(ws), at: Date.now() });

/** The open ones. `gone` is a socket that is closing. */
export const openSockets = (ctx: DurableObjectState, gone?: WebSocket): WebSocket[] =>
  ctx.getWebSockets().filter((ws) => ws !== gone && ws.readyState === WebSocket.OPEN);

/** When a socket last pinged, which the runtime answered without waking anyone. A test replaces it. */
export const pings = {
  last: (ctx: DurableObjectState, ws: WebSocket): number =>
    ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0,
};
const heardFrom = (ctx: DurableObjectState, ws: WebSocket): number =>
  Math.max(attached(ws).at, pings.last(ctx, ws));

/** When each open socket last sent anything. */
export const heard = (ctx: DurableObjectState, gone?: WebSocket): number[] =>
  openSockets(ctx, gone).map((ws) => heardFrom(ctx, ws));

/** Closes those that were silent for `SILENT_MS`: from then on they are not open. */
export function dropSilent(ctx: DurableObjectState, gone?: WebSocket): void {
  for (const ws of openSockets(ctx, gone))
    if (heardFrom(ctx, ws) + SILENT_MS <= Date.now()) ws.close(1001, 'Silent');
}

export const send = (ws: WebSocket, msg: object): void => sendText(ws, JSON.stringify(msg));

export function sendText(ws: WebSocket, text: string): void {
  try {
    ws.send(text);
  } catch {
    // It closed meanwhile. Its player is told where things stand when they come back.
  }
}
