/**
 * P-011 Uta (Red Leader, 5000, 5 Life, <Special>, {FILM}).
 * "[Activate: Main] [Once Per Turn] (1): Up to 1 of your Characters with no base effect gains +2000 power
 *  during this turn."
 * Official Q&A: a Character with only a [Counter +1000] and no card text counts as "no base effect";
 * a Character with only a [Trigger] does not.
 */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  act,
  choose,
  chooseNone,
  kind,
  mine,
  offeredCards,
  V,
} from './helpers-st0109-ind-g6.ts';

const U = 'P-011';
const KAIDO_Y = 'ST09-004'; // [DON!! x1] If you have 2 or less Life cards ... (a base effect)
const TRIGGER_ONLY = 'ST09-009'; // Fugetsu Omusubi: no card text, only a [Trigger]

const game = (p1chars: string[], p2chars: string[] = []) =>
  mine({ leader: U, characters: p1chars }, { leader: U, characters: p2chars });

describe('P-011 Uta', () => {
  it('Q&A: a vanilla Character with only a Counter value counts as having no base effect', () => {
    const g = game([V.c3]);
    activate(g, g.leader('p1'));
    expect(offeredCards(g)).toEqual([V.c3]);
  });

  it('a Character with a base effect ([Blocker], or [DON!! x1] text) is not offered', () => {
    const g = game([V.c3, V.blocker, KAIDO_Y]);
    activate(g, g.leader('p1'));
    expect(offeredCards(g)).toEqual([V.c3]);
  });

  it('Q&A: a Character whose only text is a [Trigger] is not "no base effect"', () => {
    const g = game([V.c3, TRIGGER_ONLY]);
    activate(g, g.leader('p1'));
    expect(offeredCards(g)).toEqual([V.c3]);
  });

  it('only my own Characters are offered, not the opponent ones or the Leader', () => {
    const g = game([V.c3], [V.c4]);
    activate(g, g.leader('p1'));
    expect(offeredCards(g)).toEqual([V.c3]);
  });

  it('the chosen Character gains +2000 power', () => {
    const g = game([V.c3, V.c4]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', V.c4))).toBe(6000);
  });

  it('it costs 1 DON!! (rested)', () => {
    const g = game([V.c3]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', V.c3)]);
    expect(queries.don(g.state, 'p1').rested).toBe(1);
    expect(queries.don(g.state, 'p1').active).toBe(9);
  });

  it('[Once Per Turn]: it is not offered a second time', () => {
    const g = game([V.c3]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', V.c3)]);
    expect(abilities(g, g.leader('p1'))).toHaveLength(0);
  });

  it('"up to 1": choosing nobody is allowed', () => {
    const g = game([V.c3]);
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
    expect(kind(g)).toBe('main');
  });

  it('the bonus lasts only this turn', () => {
    const g = game([V.c3]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', V.c3)]);
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
    expect(abilities(g, g.leader('p1'))).toHaveLength(1);
  });

  it('with no DON!! to rest the ability is not offered', () => {
    const g = mine(
      { leader: U, characters: [V.c3], costArea: { active: 0, rested: 10 } },
      { leader: U },
    );
    expect(abilities(g, g.leader('p1'))).toHaveLength(0);
  });
});
