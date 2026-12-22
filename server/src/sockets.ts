/** What both rooms do with a WebSocket, whatever its messages say. */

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
  return { ws, response: new Response(null, { status: 101, webSocket: client }) };
}

export const send = (ws: WebSocket, msg: object): void => sendText(ws, JSON.stringify(msg));

export function sendText(ws: WebSocket, text: string): void {
  try {
    ws.send(text);
  } catch {
    // It closed meanwhile. Its player is told where things stand when they come back.
  }
}
