/**
 * What the server says when it refuses: one fixed text per code. An engine error's own message is
 * never sent or logged, since it can name a card the player may not see.
 */
import type { Refused, RefusalCode } from './protocol.ts';

export const REFUSALS: Record<RefusalCode, string> = {
  'bad-link': "This group link doesn't work. Ask the person who shared it for a new one.",
  'bad-name': "That name can't be used. Try another one.",
  'not-a-player': "This device doesn't have a seat in this game.",
  'not-your-decision': "It isn't your decision right now.",
  stale: 'The game has moved on. Look again and choose.',
  illegal: "That move isn't legal.",
  'bad-deck': "That deck isn't legal in this format.",
  busy: "They can't play right now.",
  'update-required': 'Update to play.',
  limit: "Friend play isn't available right now. Try again later.",
  'not-yet': "You can't do that yet.",
  'no-rewind': "You haven't made a decision to go back to.",
  over: 'This game is over.',
};

export const refusal = (code: RefusalCode): Refused => ({
  t: 'refused',
  code,
  message: REFUSALS[code],
});
