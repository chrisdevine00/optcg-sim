/** OP04-064 Ms. All Sunday. */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, hand, option, play } from './helpers.ts';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { damageWith, ids, mk, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-064';
const start = (active = 5) => mk({ leader: WS_LEADER, hand: [ID] }, undefined, active);

describe('OP04-064 Ms. All Sunday', () => {
  it('[On Play] adds 1 DON!! from the DON!! deck, rested; with 6 or more DON!! on your field, draws 1', () => {
    const g = start(5);
    play(g, ID);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 6 });
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('does not draw with fewer than 6 DON!! on your field after the add', () => {
    const g = start(5);
    play(g, ID);
    option(g, '0'); // "up to 1": add none, so 5 DON!! remain
    expect(don(g, 'p1').rested + don(g, 'p1').active).toBe(5);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Trigger] DON!! −2: play this card; with too few DON!! left it draws nothing', () => {
    const g = damageWith(ID, { leader: WS_LEADER, costArea: { active: 4, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Trigger] with 8 DON!! on your field: 6 remain after the cost, +1 from the [On Play] = 7, so it draws', () => {
    const g = damageWith(ID, { leader: WS_LEADER, costArea: { active: 8, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('Q40: a DON!! a Leader effect adds after the cost is counted for the draw (4 left, +1 Leader, +1 [On Play] = 6)', () => {
    const g = damageWith(ID, { leader: WS_LEADER, costArea: { active: 6, rested: 0 } });
    // Stand-in for the Leader [Crocodile OP04-058]'s [Opponent's Turn] watcher.
    g.state = withAbilities(g.state, WS_LEADER, [
      {
        id: 'l',
        kind: 'auto',
        when: [{ event: 'donReturned', owner: 'you', cause: 'yourEffect' }],
        oncePerTurn: true,
        conditions: [{ opponentsTurn: true }],
        effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'trigger', activate: true });
    for (let i = 0; i < 4 && ['order', 'choose'].includes(dec(g)?.kind ?? ''); i++) {
      if (dec(g)!.kind === 'order') g.act(g.legal().find((x) => x.type === 'order')!);
      else addMost(g);
    }
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(6);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('Q41: once the DON!! −2 is paid the card is played (not optional)', () => {
    const g = damageWith(ID, { leader: WS_LEADER, costArea: { active: 4, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(2);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('[Trigger] with fewer than 2 DON!! the cost cannot be paid', () => {
    const g = damageWith(ID, { leader: WS_LEADER, costArea: { active: 1, rested: 0 } });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });
});
