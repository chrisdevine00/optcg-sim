/** ST37-014 Eyelashes. */
import { describe, expect, it } from 'vitest';
import { PLAIN_BLUE, V } from './helpers.ts';
import { attacked, char, CHOPPER } from './helpers-st37.ts';

const ID = 'ST37-014';

describe('ST37-014 Eyelashes', () => {
  const blocks = (chars: string[]) => {
    const g = attacked({ leader: PLAIN_BLUE, characters: chars });
    return g.isLegal({ type: 'block', blocker: char(g, 'p1', ID), player: 'p1' });
  };
  it('QA: alone on the field it has [Blocker] (it counts itself)', () => {
    expect(blocks([ID])).toBe(true);
  });
  it('with only {Alabasta} Characters it has [Blocker]', () => {
    expect(blocks([ID, CHOPPER])).toBe(true);
  });
  it('with any other Character it does not', () => {
    expect(blocks([ID, CHOPPER, V.c1])).toBe(false);
  });
});
