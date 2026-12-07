/** Official Q&A (EB-02) rulings that are not already asserted by the card's own test. */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import {
  accept,
  dec,
  don,
  expectDecision,
  game,
  hand,
  option,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  V,
} from '../cards/helpers.ts';
import { C1, C4, canHit, FISH_LEADER, koByEffect, mk, SHC } from '../cards/helpers-aeb2g1.ts';
import { BLK } from '../cards/helpers-a09g1.ts';
import { counterGame } from '../cards/helpers-aeb2g2.ts';
import { plantRun } from '../cards/helpers-w5c1.ts';

const ALL_NAMES_LEADER = 'P-700';

describe('EB02-011 Arlong', () => {
  it('Q4: a Character that cannot be rested cannot use an effect whose cost is resting it', () => {
    const g = mk(
      {
        leader: FISH_LEADER,
        hand: ['EB02-011'],
        characters: [SHC.sanji1],
        costArea: { active: 5, rested: 0 },
      },
      { characters: [V.c5, C1] },
    );
    play(g, 'EB02-011');
    pick(g, [g.leader('p1')]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    g.act({ type: 'endTurn' });
    const planted = (id: string): Ability =>
      ({
        id,
        kind: 'activate',
        when: 'activateMain',
        cost: [{ restSelf: true }],
        effect: [{ do: { draw: 1 } }],
      }) as unknown as Ability;
    g.state = withAbilities(g.state, V.c5, [planted('r')]);
    g.state = withAbilities(g.state, C1, [planted('r')]);
    const offered = (card: string): boolean =>
      g.legal().some((a) => a.type === 'activate' && a.card === g.find('p2', 'characters', card));
    expect(offered(C1)).toBe(true); // control: an unlocked Character can pay
    expect(offered(V.c5)).toBe(false); // the locked one cannot rest itself as a cost
  });

  it('Q5: a Character that cannot be rested cannot activate [Blocker]', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [BLK.c2, SHC.sanji1] },
      { leader: PLAIN_BLUE, characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    const target = g.find('p1', 'characters', BLK.c2);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cannotBeRested',
        target,
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p2',
      },
    }).state;
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expectDecision(g, 'block', 'p1');
    expect(g.legal().some((a) => a.type === 'block' && a.blocker === target)).toBe(false);
  });
});

describe('EB02-012 Gaimon', () => {
  it('Q8: a Leader treated as having every card name counts as the [Sarfunkel] that gives [Blocker]', () => {
    const g = game({ leader: ALL_NAMES_LEADER, characters: ['EB02-012'] }, { leader: PLAIN_BLUE });
    expect(g.card(g.find('p1', 'characters', 'EB02-012')).keywords).toContain('Blocker');
  });
});

describe('EB02-015 Jewelry Bonney', () => {
  it('Q10: the DON!! is still set active at the end of the turn when Bonney has left the field', () => {
    const g = mk({ hand: ['EB02-015'], costArea: { active: 7, rested: 0 } }, { characters: [C1] });
    play(g, 'EB02-015');
    expectDecision(g, 'main', 'p1');
    koByEffect(g, 'p1', 'EB02-015');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    g.act({ type: 'endTurn' });
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 6 });
  });
});

describe('EB02-019 Roronoa Zoro', () => {
  it('Q11: if the opponent drops to 1 Character after Zoro was played, he cannot attack that turn', () => {
    const g = mk(
      { characters: [{ card: 'EB02-019', playedThisTurn: true }] },
      {
        characters: [
          { card: C1, rested: true },
          { card: C4, rested: true },
        ],
      },
    );
    const me = g.find('p1', 'characters', 'EB02-019');
    expect(canHit(g, me, g.find('p2', 'characters', C1))).toBe(true);
    koByEffect(g, 'p2', C4);
    expect(canHit(g, me, g.find('p2', 'characters', C1))).toBe(false);
  });
});

describe('EB02-022 Usopp', () => {
  it('Q13: power lowered by [Shanks] counts at its current value when the [On Play] checks', () => {
    // Shanks (-1000 to all of p1's Characters): Usopp is 4000 and the two 6000s are 5000.
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [V.c4, V.c4],
        hand: ['EB02-022', V.c2],
        costArea: { active: 10, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: ['OP09-004'] },
    );
    play(g, 'EB02-022');
    expect(g.power(g.find('p1', 'characters', 'EB02-022'))).toBe(4000);
    // Two Characters of 5000 or more: the condition holds and the play is offered.
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(V.c2);
  });
});

describe('EB02-033 Klabautermann', () => {
  it('Q17: a Leader treated as having every card name counts as [Merry Go] for [Blocker]', () => {
    const g = game({ leader: ALL_NAMES_LEADER, characters: ['EB02-033'] }, { leader: PLAIN_BLUE });
    expect(g.card(g.find('p1', 'characters', 'EB02-033')).keywords).toContain('Blocker');
  });
});

describe('EB02-035 Sanji & Pudding', () => {
  it('Q19: a DON!! -1 paid before the play counts: 7 against 6 becomes 6 against 6 and it draws', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['ST18-005', 'EB02-035'],
        costArea: { active: 7, rested: 0 },
      },
      { leader: PLAIN_BLUE, costArea: { active: 6, rested: 0 } },
    );
    play(g, 'ST18-005');
    accept(g); // pay DON!! -1
    while (
      dec(g)?.kind === 'choose' &&
      !g.legal().some((a) => a.type === 'pick' && a.choice === g.find('p1', 'hand', 'EB02-035'))
    ) {
      g.act(g.legal().find((a) => a.type === 'pick')!);
    }
    pick(g, [g.find('p1', 'hand', 'EB02-035')]);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 6 });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain('EB02-035');
    expect(hand(g, 'p1')).toHaveLength(1); // drew the card
  });
});

describe("EB02-059 Without Your Help I Can't Become the King of the Pirates!!!!", () => {
  it('Q23: [Sanji] of cost 6 or more, or of a color other than yellow, cannot be played', () => {
    const SANJI_RED1 = 'OP04-007';
    const SANJI_BLUE6 = 'OP11-051';
    const SANJI_YELLOW2 = 'OP03-102';
    const g = counterGame('EB02-059', {
      leader: 'ST01-001',
      life: [PURPLE],
      hand: ['EB02-059', SANJI_RED1, SANJI_BLUE6, SANJI_YELLOW2],
    });
    pick(g, [g.leader('p1')]);
    const offered = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(offered).toContain(g.find('p1', 'hand', SANJI_YELLOW2));
    expect(offered).not.toContain(g.find('p1', 'hand', SANJI_RED1));
    expect(offered).not.toContain(g.find('p1', 'hand', SANJI_BLUE6));
  });
});

describe('EB02-061 Monkey.D.Luffy', () => {
  it("Q24: if the opponent's DON!! drops from 5 to 4 after he was played, he cannot attack", () => {
    const g = mk(
      { leader: 'OP04-001', characters: [{ card: 'EB02-061', playedThisTurn: true }, SHC.sanji1] },
      { costArea: { active: 5, rested: 0 } },
    );
    const me = g.find('p1', 'characters', 'EB02-061');
    expect(canHit(g, me, g.leader('p2'))).toBe(true);
    // An effect returns one of the opponent's DON!! to their DON!! deck: 5 becomes 4.
    plantRun(g, 'p1', SHC.sanji1, [{ do: { returnDon: { n: 1, player: 'opponent' } } }]);
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(don(g, 'p2')).toMatchObject({ active: 4 });
    expect(canHit(g, me, g.leader('p2'))).toBe(false);
  });
});
