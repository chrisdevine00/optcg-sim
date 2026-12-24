/**
 * What reading a client's message starts with, in either room. Nothing in a message is trusted: a
 * reader (game-message.ts, group-message.ts) rebuilds it from the fields its type has.
 */

/** Longer than any real message: a sealed deck with its whole pool is about 2 KB. */
const MAX_MESSAGE = 16_384;

export type Fields = Record<string, unknown>;
export const isObject = (v: unknown): v is Fields =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
export const text = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.length <= max;
export const bool = (v: unknown): v is boolean => typeof v === 'boolean';

/** The message's fields, or null for what is not a message: too long, not JSON, or not an object. */
export function fieldsOf(raw: string | ArrayBuffer): Fields | null {
  if (typeof raw !== 'string' || raw.length > MAX_MESSAGE) return null;
  try {
    const m: unknown = JSON.parse(raw);
    return isObject(m) ? m : null;
  } catch {
    return null;
  }
}
