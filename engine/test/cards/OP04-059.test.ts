/** OP04-059 Iceburg. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  endCounter,
  expectDecision,
  passBlock,
  takeDamage,
} from './helpers.ts';
import { BW_LEADER, oppAttack, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-059';
const attacked = (leader: string, chars: string[] = [ID]) =>
  oppAttack({ leader, characters: chars, costArea: { active: 3, rested: 0 } });
const canBlock = (g: ReturnType<typeof attacked>) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p1', 'characters', ID));

describe('OP04-059 Iceburg', () => {
  it("[On Your Opponent's Attack] DON!! −1: with a {Water Seven} Leader, gains [Blocker] and can block", () => {
    const g = attacked(WS_LEADER);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Blocker');
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
    expectDecision(g, 'block', 'p1');
    expect(canBlock(g)).toBe(true);
  });

  it('declining pays no DON!! and Iceburg cannot block', () => {
    const g = attacked(WS_LEADER);
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
    expectDecision(g, 'block', 'p1');
    expect(canBlock(g)).toBe(false);
  });

  it('with a Leader that is not {Water Seven} the DON!! is still returned (the "If" follows the colon) and no [Blocker] is gained', () => {
    const g = attacked(BW_LEADER);
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Blocker');
    expect(canBlock(g)).toBe(false);
  });

  it('with no DON!! on the field the cost cannot be paid', () => {
    const g = oppAttack({ leader: WS_LEADER, characters: [ID] });
    expectDecision(g, 'block', 'p1');
    expect(canBlock(g)).toBe(false);
  });

  it('the [Blocker] lasts the rest of the turn, after the battle ends', () => {
    const g = attacked(WS_LEADER);
    accept(g);
    passBlock(g);
    endCounter(g);
    takeDamage(g);
    expectDecision(g, 'main', 'p2');
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });
});
