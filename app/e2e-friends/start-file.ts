import type { GameServerMsg } from '../../server/src/protocol.ts';

/** From the root of the repository. */
export const START_FILE = '.cache/e2e-friends/start.json';
/** The same game later, on Ben's turn. */
export const THEIRS_FILE = '.cache/e2e-friends/theirs.json';
/** What a finished game says when it is opened, by how it ended. */
export const ENDS_FILE = '.cache/e2e-friends/ends.json';
export type Ends = Record<'rules' | 'ended' | 'updated', GameServerMsg[]>;
