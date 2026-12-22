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

/** The hash of the group there is now. Null with no secret set: then there is none. */
export const currentGroup = (env: Env): Promise<string | null> =>
  env.GROUP_SECRET ? groupHash(env.GROUP_SECRET) : Promise.resolve(null);

/** The current group's hash if `given` is its secret, or null. Takes as long for any wrong one. */
export async function groupFor(env: Env, given: string | null): Promise<string | null> {
  if (!env.GROUP_SECRET || !given) return null;
  const [a, b] = await Promise.all([digest(env.GROUP_SECRET), digest(given)]);
  return crypto.subtle.timingSafeEqual(a, b) ? toHex(new Uint8Array(a)) : null;
}
