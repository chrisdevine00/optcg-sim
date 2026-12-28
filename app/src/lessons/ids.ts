/**
 * Which lessons have scenes, by id and title: what the Learn and Progress pages need, without the
 * positions themselves (a test keeps this list and `scenes.ts` the same).
 */
export const SCENE_IDS: Readonly<Record<string, readonly { id: string; title: string }[]>> = {
  L03: [
    { id: 'pay-and-power', title: 'Two jobs' },
    { id: 'where-it-counts', title: 'Where it counts' },
  ],
  L04: [
    { id: 'ties', title: 'Ties are yours' },
    { id: 'just-played', title: 'Ready to swing' },
  ],
  L05: [
    { id: 'step-in', title: 'Step in' },
    { id: 'one-card', title: 'One card is enough' },
  ],
  L06: [
    { id: 'pull-the-trigger', title: 'Pull the Trigger' },
    { id: 'double-attack', title: 'Twice the damage' },
  ],
  L07: [
    { id: 'rush', title: 'Straight in' },
    { id: 'don-condition', title: 'Switch it on' },
  ],
  L25: [
    { id: 'right-now', title: 'What it is now' },
    { id: 'shrink', title: 'Cut down to size' },
  ],
  L26: [
    { id: 'out-of-reach', title: 'Another way in' },
    { id: 'leader-or-character', title: 'Leader or Character' },
  ],
  L27: [
    { id: 'their-turn-power', title: 'Ready for their turn' },
    { id: 'leave-one-up', title: 'Leave one up' },
  ],
  L18: [
    { id: 'keep-a-shield', title: 'Keep a shield' },
    { id: 'right-size', title: 'The right size' },
  ],
  L10: [
    { id: 'plain-hit', title: 'Worth a card?' },
    { id: 'do-the-math', title: 'Do the math first' },
  ],
  L09: [
    { id: 'no-waste', title: 'Every DON!! a job' },
    { id: 'twice', title: 'Use it twice' },
  ],
  L11: [
    { id: 'banish', title: 'A hit that gives nothing' },
    { id: 'hold-the-win', title: 'Hold on to the win' },
  ],
  L14: [
    { id: 'board-or-face', title: 'Leader or Character?' },
    { id: 'two-threats', title: 'Two real threats' },
  ],
  L15: [
    { id: 'count-the-hits', title: 'Count the hits' },
    { id: 'clear-the-way', title: 'Clear the way' },
  ],
  L16: [
    { id: 'one-card-left', title: 'One card left' },
    { id: 'make-them-pay', title: 'Make them pay twice' },
  ],
  L17: [
    { id: 'win-the-race', title: 'Win the race' },
    { id: 'keep-the-lead', title: 'Build and strike' },
  ],
  L20: [
    { id: 'two-for-one', title: 'Two for one' },
    { id: 'let-him-go', title: 'Let him go' },
  ],
  L21: [
    { id: 'spend-it-right', title: 'Spend it where it counts' },
    { id: 'off-switch', title: 'Switch off the Blocker' },
  ],
};

export const sceneKey = (code: string, id: string) => `${code}/${id}`;

/** How many of a lesson's scenes were played, and when the last of them was, once all are. */
export function scenesPlayed(
  code: string,
  played: Readonly<Record<string, string>> = {},
): { done: number; of: number; at: string | null } {
  const all = SCENE_IDS[code] ?? [];
  const dates = all.flatMap(({ id }) => played[sceneKey(code, id)] ?? []).sort();
  const whole = all.length > 0 && dates.length === all.length;
  return { done: dates.length, of: all.length, at: whole ? dates.at(-1)! : null };
}
