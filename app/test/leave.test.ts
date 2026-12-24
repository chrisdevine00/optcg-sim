/** Which games ask before they are left, and with what words (src/play/game/leave.ts). */
import { describe, expect, it } from 'vitest';
import { leaveWords } from '../src/play/game/leave.ts';

type Args = Parameters<typeof leaveWords>;
const view = ({ phase = 'main', p1 = 0, p2 = 0, result = null as object | null } = {}) =>
  ({
    result,
    turn: { phase },
    zones: { p1: { hand: Array(p1).fill({}) }, p2: { hand: Array(p2).fill({}) } },
  }) as unknown as Args[1];

describe('leaveWords', () => {
  it.each(['ai', 'hotseat'] as const)('%s: a running game says what is lost', (mode) => {
    expect(leaveWords(mode, view())).toMatchObject({
      title: 'Leave this game?',
      body: 'You can’t come back to it.',
    });
  });
  it('a friend game goes on at the server, and says so', () => {
    const words = leaveWords('friend', view());
    expect(words?.title).toBe('Leave this game?');
    expect(words?.body).toBe('It isn’t over. You can open it again from the Friends page.');
    expect(leaveWords('friend', view({ result: { draw: 'bothLost' } }))).toBeNull();
  });
  it('watching has nothing to lose', () => {
    expect(leaveWords('watch', view())).toBeNull();
  });
  it('a finished game does not ask', () => {
    expect(leaveWords('ai', view({ result: { winner: 'p1' } }))).toBeNull();
    expect(leaveWords('hotseat', view({ result: { draw: 'bothLost' } }))).toBeNull();
  });
  it('setup asks once an opening hand is dealt', () => {
    expect(leaveWords('ai', view({ phase: 'setup' }))).toBeNull();
    expect(leaveWords('ai', view({ phase: 'setup', p1: 5 }))).not.toBeNull();
    expect(leaveWords('hotseat', view({ phase: 'setup', p2: 5 }))).not.toBeNull();
  });
});
