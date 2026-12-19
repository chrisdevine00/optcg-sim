/**
 * P-073 Sabo (Yellow Character, cost 5, 5000, Counter +2000, {Revolutionary Army}/{Dressrosa}).
 * "[Activate:Main][Once Per Turn] You may add 1 card from the top or bottom of your Life cards to
 *  your hand: This Character gains +1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  at,
  atMain,
  canActivate,
  decision,
  endTurn,
  hand,
  kind,
  pos,
  outcomes,
  activations,
} from './helpers-p2-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const SABO = 'P-073';
const LIFE = ['OP02-060', 'ST05-007', 'OP01-023']; // top first

const sabo = (g: TestGame) => at(g, 'p1', 'characters', SABO);
const game = (life: string[] = LIFE) => pos({ characters: [SABO], life }, {});
const lifeIds = (g: TestGame) => g.zone('p1', 'life').map((c) => c.card);

/** Activate and answer top/bottom (whatever way the engine asks) preferring `end`. */
function use(g: TestGame, end: 'top' | 'bottom') {
  activate(g, sabo(g));
  for (let i = 0; i < 6; i++) {
    const d = decision(g);
    if (!d || d.player !== 'p1' || d.kind === 'main') return;
    const options = g.legal().filter((a) => a.type === 'pick');
    const named = options.find(
      (a) => typeof a.choice === 'object' && 'option' in a.choice && a.choice.option === end,
    );
    g.act((named ?? options[0] ?? { type: 'done' }) as never);
  }
}

describe('P-073 Sabo', () => {
  it('top: the top Life card goes to my hand and Sabo gains +1000 (6000)', () => {
    const g = game();
    use(g, 'top');
    expect(hand(g, 'p1')).toEqual([LIFE[0]]);
    expect(lifeIds(g)).toEqual([LIFE[1], LIFE[2]]);
    expect(g.power(sabo(g))).toBe(6000);
  });

  it('bottom: the bottom Life card goes to my hand instead', () => {
    const g = game();
    use(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([LIFE[2]]);
    expect(lifeIds(g)).toEqual([LIFE[0], LIFE[1]]);
    expect(g.power(sabo(g))).toBe(6000);
  });

  it('only the top or the bottom card can be taken, never the middle one', () => {
    const g = game();
    activate(g, sabo(g));
    const results = outcomes(
      g,
      'p1',
      (x) => (decision(x)?.kind === 'main' ? `taken:${hand(x, 'p1').join(',')}` : 'pending'),
      8,
    );
    expect([...results].filter((r) => r.startsWith('taken:')).sort()).toEqual(
      [`taken:${LIFE[0]}`, `taken:${LIFE[2]}`].sort(),
    );
  });

  it('[Once Per Turn]: it cannot be used twice in one turn', () => {
    const g = game();
    use(g, 'top');
    expect(atMain(g, 'p1')).toBe(true);
    expect(canActivate(g, sabo(g))).toBe(false);
    expect(g.power(sabo(g))).toBe(6000);
  });

  it('the +1000 lasts this turn only', () => {
    const g = game();
    use(g, 'top');
    endTurn(g);
    expect(g.power(sabo(g))).toBe(5000);
  });

  it('it is usable again in my next turn', () => {
    const g = game();
    use(g, 'top');
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(canActivate(g, sabo(g))).toBe(true);
  });

  it('with 1 Life card left it may still take it (Life 0 does not lose the game)', () => {
    const g = game([LIFE[0]!]);
    use(g, 'top');
    expect(lifeIds(g)).toEqual([]);
    expect(hand(g, 'p1')).toEqual([LIFE[0]]);
    expect(g.power(sabo(g))).toBe(6000);
    expect(kind(g)).toBe('main');
  });

  it('with no Life cards the cost cannot be paid: the ability is not offered and Sabo gains nothing', () => {
    const g = game([]);
    expect(activations(g, sabo(g))).toHaveLength(0);
    expect(g.power(sabo(g))).toBe(5000);
  });

  it('two Sabos: each has its own [Once Per Turn]', () => {
    const g = pos({ characters: [SABO, SABO], life: LIFE }, {});
    const first = at(g, 'p1', 'characters', SABO, 0);
    const second = at(g, 'p1', 'characters', SABO, 1);
    activate(g, first);
    for (let i = 0; i < 4 && kind(g) === 'choose'; i++)
      act(g, g.legal().find((a) => a.type === 'pick') as never);
    expect(canActivate(g, first)).toBe(false);
    expect(canActivate(g, second)).toBe(true);
  });
});
