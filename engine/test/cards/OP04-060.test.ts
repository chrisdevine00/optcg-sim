/** OP04-060 Crocodile. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  expectDecision,
  hand,
  passBlock,
  payDon,
  pick,
  play,
  trash,
  V,
  game,
} from './helpers.ts';
import { AKP_LEADER, BW_LEADER, oppAttack } from './helpers-op04g3.ts';

const ID = 'OP04-060';
const played = (leader: string) => {
  const g = game(
    { leader, hand: [ID], costArea: { active: 10, rested: 0 } },
    { leader: AKP_LEADER },
  );
  play(g, ID);
  return g;
};

describe('OP04-060 Crocodile', () => {
  it('[On Play] DON!! −2: with a {Baroque Works} Leader, adds the top card of your deck to the top of your Life', () => {
    const g = played(BW_LEADER);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    payDon(g);
    accept(g);
    expect(g.zone('p1', 'life')).toHaveLength(4);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
    expect(don(g, 'p1').deck).toBe(2);
  });

  it('"up to 1": the card may be left on the deck (the DON!! stays paid)', () => {
    const g = played(BW_LEADER);
    accept(g);
    payDon(g);
    decline(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(2);
  });

  it('with a Leader that is not {Baroque Works} the DON!! is still returned and no Life is added', () => {
    const g = played(AKP_LEADER);
    accept(g);
    payDon(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(2);
    expectDecision(g, 'main', 'p1');
  });

  it('declining the DON!! cost adds nothing and returns nothing', () => {
    const g = played(BW_LEADER);
    decline(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(0);
  });

  const attacked = (extra: Record<string, unknown> = {}) =>
    oppAttack(
      {
        leader: BW_LEADER,
        characters: [ID],
        hand: [V.c1],
        costArea: { active: 3, rested: 0 },
        ...extra,
      },
      [V.c7, V.c6],
    );

  it("[On Your Opponent's Attack] [Once Per Turn] DON!! −1: draws 1 card and trashes 1 card from your hand", () => {
    const g = attacked();
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
  });

  it('may trash the card just drawn', () => {
    const g = attacked();
    accept(g);
    pick(g, [g.zone('p1', 'hand').find((c) => c.card !== V.c1)!.instance]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('declining pays no DON!! and draws nothing', () => {
    const g = attacked();
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('[Once Per Turn]: a second attack in the same turn does not offer it again', () => {
    const g = attacked();
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    passBlock(g);
    while (g.legal().some((a) => a.type === 'endCounter')) g.act({ type: 'endCounter' });
    while (g.legal().some((a) => a.type === 'trigger')) g.act({ type: 'trigger', activate: false });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c6), target: g.leader('p1') });
    expectDecision(g, 'block', 'p1');
  });
});
