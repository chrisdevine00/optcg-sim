/** OP07-019 Jewelry Bonney (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, pick } from './helpers.ts';
import { withAbilities } from '../../src/testing.ts';
import { canPick, finishBattle, game, p2Attacks, PLAIN_BLUE, V } from './helpers-op07g1.ts';

const ID = 'OP07-019';

const oppAttack = (extra: object = {}) =>
  p2Attacks(
    { leader: ID, characters: [V.c1], costArea: { active: 3, rested: 0 }, ...extra },
    V.c4,
    [V.c4, V.c5],
  );

describe('OP07-019 Jewelry Bonney (Leader)', () => {
  it("[On Your Opponent's Attack] [Once Per Turn] rest 1 DON!!: rests up to 1 of the opponent's Leader or Characters", () => {
    const g = oppAttack();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(true);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it("the opponent's Leader may be rested", () => {
    const g = oppAttack();
    accept(g);
    pick(g, [g.leader('p2')]);
    expect(g.card(g.leader('p2')).rested).toBe(true);
  });

  it('"up to 1": nothing may be chosen (the DON!! is still rested)', () => {
    const g = oppAttack();
    accept(g);
    g.act({ type: 'done' });
    expect(don(g, 'p1').rested).toBe(1);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(false);
  });

  it('declining pays nothing and rests nothing; with no active DON!! it cannot be accepted', () => {
    const g = oppAttack();
    decline(g);
    expect(don(g, 'p1').rested).toBe(0);
    expectDecision(g, 'block', 'p1');

    const poor = oppAttack({ costArea: { active: 0, rested: 3 } });
    if (dec(poor)?.kind === 'optional') {
      expect(poor.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(poor);
    }
    expect(don(poor, 'p1').rested).toBe(3);
  });

  it('QA-OP07 Q8: Once Per Turn is spent only when used: a declined attack leaves it for the next', () => {
    const g = oppAttack();
    decline(g);
    finishBattle(g);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: g.leader('p1') });
    expectDecision(g, 'optional', 'p1'); // offered again
  });

  it('is Once Per Turn: after it was used a second attack does not offer it', () => {
    const g = oppAttack();
    accept(g);
    pick(g, [g.leader('p2')]);
    finishBattle(g);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: g.leader('p1') });
    expect(dec(g)?.kind).toBe('block');
  });

  it("QA-OP07 Q32: a Character played by the attacker's [Jinbe] [On Play] after the effect is not rested by it", () => {
    const g = game(
      { leader: ID, characters: [V.c1], costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE, hand: ['OP07-045', 'ST03-011'] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, PLAIN_BLUE, [
      {
        id: 'wa',
        kind: 'auto',
        when: ['whenAttacking'],
        effect: [
          {
            do: {
              play: {
                what: {
                  from: 'hand',
                  owner: 'you',
                  filter: { name: 'Jinbe' },
                  pick: { exactly: 1 },
                },
              },
            },
          },
        ],
      } as never,
    ]);
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
    pick(g, [g.find('p2', 'hand', 'OP07-045')]); // Jinbe is played by the [When Attacking]
    // Bonney's effect is offered now, before Jinbe's [On Play] has resolved.
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(canPick(g, g.find('p2', 'characters', 'OP07-045'))).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual(['OP07-045']);
    pick(g, [g.find('p2', 'characters', 'OP07-045')]);
    pick(g, [g.find('p2', 'hand', 'ST03-011')]); // Jinbe's [On Play] plays the Warlord afterwards
    const buggy = g.zone('p2', 'characters').find((c) => c.card === 'ST03-011');
    expect(buggy).toBeDefined();
    expect(buggy!.rested).toBe(false);
  });
});
