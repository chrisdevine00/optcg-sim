/** "Leave this game?": which games ask before they are left, and what they say is lost. */
import type { GameController } from './controller.ts';

export interface LeaveWords {
  title: string;
  body: string;
  stay: string;
  go: string;
}

const GONE: LeaveWords = {
  title: 'Leave this game?',
  body: 'You can’t come back to it.',
  stay: 'Keep playing',
  go: 'Leave game',
};

/** A friend game goes on at the server: only its place on this screen is left. */
const RESUMES: LeaveWords = {
  title: 'Leave this game?',
  body: 'It isn’t over. You can open it again from the Friends page.',
  stay: 'Keep playing',
  go: 'Leave game',
};

/** By game type. One that is not here has nothing to lose, and is left without a question. */
const WORDS: Partial<Record<GameController['config']['mode'], LeaveWords>> = {
  ai: GONE,
  hotseat: GONE,
  friend: RESUMES,
};

/** What to ask, or null: the game is over, or no hand has been dealt yet. */
export function leaveWords(
  mode: GameController['config']['mode'],
  { result, turn, zones }: ReturnType<GameController['view']>,
): LeaveWords | null {
  if (result) return null;
  if (turn.phase === 'setup' && !zones.p1.hand.length && !zones.p2.hand.length) return null;
  return WORDS[mode] ?? null;
}
