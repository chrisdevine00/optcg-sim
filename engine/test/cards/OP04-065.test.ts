/** OP04-065 Miss.Goldenweek(Marianne). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import {
  AKP_LEADER,
  BW_LEADER,
  canPick,
  damageWith,
  ids,
  mk,
  WS_LEADER,
} from './helpers-op04g3.ts';

const ID = 'OP04-065';
const start = (leader: string) =>
  mk({ leader, hand: [ID] }, { leader: WS_LEADER, characters: [V.c5, V.c6, V.c2] });

describe('OP04-065 Miss.Goldenweek(Marianne)', () => {
  it("[On Play] with a {Baroque Works} Leader: an opponent's Character with a cost of 5 or less cannot attack", () => {
    const g = start(BW_LEADER);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.card(g.find('p2', 'characters', V.c5)).cannotAttack).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c2)).cannotAttack).toBeFalsy();
  });

  it("lasts through the opponent's next turn and ends at the start of your next turn", () => {
    const g = start(BW_LEADER);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c5)).cannotAttack).toBe(true);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c5)).cannotAttack).toBeFalsy();
  });

  it('"up to 1": may choose nothing', () => {
    const g = start(BW_LEADER);
    play(g, ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c5)).cannotAttack).toBeFalsy();
  });

  it('without a {Baroque Works} Leader nothing happens', () => {
    const g = start(AKP_LEADER);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p2', 'characters', V.c5)).cannotAttack).toBeFalsy();
  });

  it('[Trigger] DON!! −1: play this card', () => {
    const g = damageWith(ID, { leader: BW_LEADER, costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
