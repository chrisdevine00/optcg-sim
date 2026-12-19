/**
 * OP02-026 Sanji (Leader, Blue/Green, 5000, 4 Life, {Straw Hat Crew}).
 * "[Once Per Turn] When you play a Character with no base effect from your hand, if you have 3 or
 * less Characters, set up to 2 of your DON!! cards as active."
 * Q&A (QA-OP02, OP02-026): the Character count includes the one just played (3 before, 4 after: no);
 * with 0 Characters the effect is not skippable; it works on the opponent's turn as well.
 * Rules: only a rested DON!! in the cost area can be set active; "up to 2" allows 0, 1 or 2.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  don,
  kind,
  myTurn,
  optionChoices,
  pickOpt,
  play,
  SC,
  side,
} from './helpers-op02-ind-g1.ts';

const SANJI = 'OP02-026';

function game(hand: string[], chars: PlayerSpec['characters'] = [], rested = 2, active = 3) {
  return myTurn(
    side(SANJI, SC.c1, { hand, characters: chars, costArea: { active, rested } }),
    side(SC.croc, SC.mohji),
  );
}

/** Take the "up to N" count if asked. */
function take(g: ReturnType<typeof game>, n: number) {
  if (kind(g) === 'choose' && optionChoices(g).length) pickOpt(g, String(n));
}

describe('OP02-026 Sanji: [Once Per Turn] playing a Character with no base effect from hand with 3 or less Characters: set up to 2 DON!! active', () => {
  it('happy path: a vanilla Character is played; 2 rested DON!! are set active', () => {
    const g = game([SC.c1], [], 2, 3);
    play(g, g.find('p1', 'hand', SC.c1));
    // 3 active - 1 for the cost = 2 active, 3 rested before the effect
    take(g, 2);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 1 });
  });

  it('the DON!! paid for the played Character can be set active again', () => {
    const g = game([SC.c1], [], 0, 1);
    play(g, g.find('p1', 'hand', SC.c1));
    take(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0 });
  });

  it('"up to 2": 1 can be chosen', () => {
    const g = game([SC.c1], [], 3, 3);
    play(g, g.find('p1', 'hand', SC.c1));
    take(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3 });
  });

  it('"up to 2": 0 can be chosen (if asked at all)', () => {
    const g = game([SC.c1], [], 3, 3);
    play(g, g.find('p1', 'hand', SC.c1));
    if (kind(g) === 'choose') {
      expect(optionChoices(g)).toContain('0');
      pickOpt(g, '0');
    }
    expect(don(g, 'p1').active).toBe(2);
  });

  it('never sets more than 2 even with more rested DON!!', () => {
    const g = game([SC.c1], [], 5, 3);
    play(g, g.find('p1', 'hand', SC.c1));
    if (kind(g) === 'choose') expect(optionChoices(g)).not.toContain('3');
    take(g, 2);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 4 });
  });

  it('with 2 Characters before (3 after the play) it still works', () => {
    const g = game([SC.c1], [SC.c2, SC.c3], 2, 3);
    play(g, g.find('p1', 'hand', SC.c1));
    take(g, 2);
    expect(don(g, 'p1').active).toBe(4);
  });

  it('Q&A: with 3 Characters before (4 after the play) it does not work', () => {
    const g = game([SC.c1], [SC.c2, SC.c3, SC.c4], 2, 3);
    play(g, g.find('p1', 'hand', SC.c1));
    expect(kind(g)).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 3 });
  });

  it('a Character that has a base effect ([On Play]) does not trigger it', () => {
    const g = game([SC.p0], [], 2, 3);
    play(g, g.find('p1', 'hand', SC.p0));
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 3 });
  });

  it('[Once Per Turn]: a second vanilla Character in the same turn does not set DON!! again', () => {
    const g = game([SC.c1, SC.c2], [], 2, 4);
    play(g, g.find('p1', 'hand', SC.c1));
    take(g, 2);
    const after1 = don(g, 'p1');
    expect(after1).toMatchObject({ active: 5, rested: 1 });
    play(g, g.find('p1', 'hand', SC.c2));
    expect(kind(g)).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3 });
  });

  it('a Character with a base effect played first does not use up the Once Per Turn', () => {
    const g = game([SC.p0, SC.c1], [], 2, 4);
    play(g, g.find('p1', 'hand', SC.p0));
    play(g, g.find('p1', 'hand', SC.c1));
    take(g, 2);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 2 });
  });
});
