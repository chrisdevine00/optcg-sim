/**
 * The group's secret: whoever has the link has it, and it is all that keeps strangers out. Only its
 * hash is used past this file, as the group's name (`idFromName`) and in the games it made. So a
 * new secret is a new, empty group, and what belongs to the old one can tell that it is old.
 *
 * Never logged, nor any URL that holds it (`/group?k=`).
 */
import type { Env } from './index.ts';
import { toHex } from './random.ts';

const digest = (secret: string): Promise<ArrayBuffer> =>
  crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));

export const groupHash = async (secret: string): Promise<string> =>
  toHex(new Uint8Array(await digest(secret)));

/** Without the whitespace that is easily pasted around it, which would lock everyone out. */
const trimmed = (secret: string | null | undefined): string => secret?.trim() ?? '';

/** The hash of the group there is now. Null with no secret set: then there is none. */
export async function currentGroup(env: Env): Promise<string | null> {
  const secret = trimmed(env.GROUP_SECRET);
  return secret === '' ? null : groupHash(secret);
}

/** The current group's hash if `given` is its secret, or null. Takes as long for any wrong one. */
export async function groupFor(env: Env, given: string | null): Promise<string | null> {
  const secret = trimmed(env.GROUP_SECRET);
  const theirs = trimmed(given);
  if (secret === '' || theirs === '') return null;
  const [a, b] = await Promise.all([digest(secret), digest(theirs)]);
  return crypto.subtle.timingSafeEqual(a, b) ? toHex(new Uint8Array(a)) : null;
}
