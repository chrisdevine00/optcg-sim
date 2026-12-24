/** Reading what a client sends to the group, as strictly as game-message.ts reads a game's. */
import { readName } from './members.ts';
import { bool, fieldsOf, text } from './message.ts';
import type { ChallengeFormat, GroupClientMsg, RefusalCode } from './protocol.ts';

const FORMATS: Record<ChallengeFormat, true> = { standard: true, extra: true, sealed: true };
const isFormat = (v: unknown): v is ChallengeFormat =>
  typeof v === 'string' && Object.hasOwn(FORMATS, v);

/**
 * One message: what it says; the refusal to answer with, for a name that cannot be used; or null for
 * anything else, which gets no answer.
 */
export function readGroupMessage(raw: string | ArrayBuffer): GroupClientMsg | RefusalCode | null {
  const m = fieldsOf(raw);
  if (!m) return null;
  switch (m.t) {
    case 'join': {
      const name = typeof m.name === 'string' ? readName(m.name) : null;
      if (name === null) return 'bad-name';
      if (m.token === undefined) return { t: 'join', name };
      return text(m.token, 200) ? { t: 'join', name, token: m.token } : null;
    }
    case 'challenge':
      if (!text(m.to, 200) || !isFormat(m.format)) return null;
      return { t: 'challenge', to: m.to, format: m.format };
    case 'answer':
      if (!text(m.challenge, 100) || !bool(m.accept)) return null;
      return { t: 'answer', challenge: m.challenge, accept: m.accept };
    case 'withdraw':
      return text(m.challenge, 100) ? { t: 'withdraw', challenge: m.challenge } : null;
    default:
      return null;
  }
}
