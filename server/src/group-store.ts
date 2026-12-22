/**
 * What the group saves: its members, their open challenges and their unfinished games. Who is online
 * is not here but on the sockets themselves (group-room.ts), which live through a sleep too.
 */
import { KvStore } from './kv-store.ts';
import type { GroupMember } from './members.ts';
import type { ChallengeFormat, Member } from './protocol.ts';
import type { RoomInit } from './room-store.ts';

export interface Challenge {
  id: string;
  /** Names, as the members have them. */
  from: string;
  to: string;
  format: ChallengeFormat;
  /** The device that sent it, which gets the seat. */
  token: string;
  at: number;
}

/** An unfinished game, by its id in `games`: both its players count as playing. */
export interface Game {
  seats: RoomInit['seats'];
  /** When it was saved, just before its room was asked for. */
  at: number;
  /** Its room has not answered yet, so nobody was told of it. */
  making?: true;
  /** The challenge it came from. Absent: it is a rematch. */
  challenge?: string;
}

export interface GroupStored {
  /** In the order they joined. */
  members: GroupMember[];
  challenges: Challenge[];
  games: Record<string, Game>;
  /** The rematches made and when, by their ids: a repeated ask for one must not make it again. */
  made: Record<string, number>;
  /** The member list as it was last sent. */
  shown: Member[];
  /** When this was last seen to be the current group. */
  checked: number;
}

export class GroupStore extends KvStore<GroupStored> {}
