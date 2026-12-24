/**
 * Who is in the group: names, and the devices (tokens) each name was joined from. The link is what
 * keeps strangers out, so a name can be joined from any device that has it.
 */
import { randomHex } from './random.ts';

export interface GroupMember {
  /** In the casing first used. */
  name: string;
  /** One per device, the one that joined last at the end. */
  tokens: string[];
}

export const MAX_NAME = 20;
/** Far more than a group of friends has; they are there so that storage has an end. */
export const MAX_MEMBERS = 100;
export const MAX_TOKENS = 20;

/** Control characters and line breaks; what turns the direction of text around; half a character. */
const BARRED = /[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}\p{Cs}]/u;

/** The name to use, or null if it cannot be one. */
export function readName(raw: string): string | null {
  const name = raw.trim().normalize('NFC');
  if (BARRED.test(name) || [...name].length > MAX_NAME || key(name) === '') return null;
  return name;
}

/** Equal for names that look the same but for their casing. Invisible characters do not count. */
const key = (name: string): string =>
  name
    .normalize('NFKC')
    .replace(/\p{Default_Ignorable_Code_Point}/gu, '')
    // Again: a letter and its accent may have been apart only by what is gone now.
    .normalize('NFKC')
    .trim()
    .toLowerCase();

export const findMember = (
  members: readonly GroupMember[],
  name: string,
): GroupMember | undefined => members.find((m) => key(m.name) === key(name));

/**
 * `name` joins from the device `token`, or from a new one if that is not theirs: the members after it,
 * and who joined with which token. Null if there is no room: every member's place is taken, or
 * every device of this one is `inUse`. Otherwise a new device takes the place of the one that
 * joined longest ago.
 */
export function joinMember(
  members: readonly GroupMember[],
  name: string,
  token: string | undefined,
  inUse: ReadonlySet<string>,
): { members: GroupMember[]; name: string; token: string } | null {
  const member = findMember(members, name);
  if (!member) {
    if (members.length >= MAX_MEMBERS) return null;
    const first = randomHex();
    return { members: [...members, { name, tokens: [first] }], name, token: first };
  }
  const known = token !== undefined && member.tokens.includes(token);
  const joined = known ? token : randomHex();
  let others = member.tokens.filter((t) => t !== joined);
  if (others.length >= MAX_TOKENS) {
    const oldest = others.find((t) => !inUse.has(t));
    if (oldest === undefined) return null;
    others = others.filter((t) => t !== oldest);
  }
  const after = { ...member, tokens: [...others, joined] };
  return {
    members: members.map((m) => (m === member ? after : m)),
    name: member.name,
    token: joined,
  };
}
