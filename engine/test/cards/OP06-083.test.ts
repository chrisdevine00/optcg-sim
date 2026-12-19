/** OP06-083 Oars. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, play, PLAIN_PURPLE, PURPLE } from './helpers.ts';
import { activate, canPick, dn, mk, offeredAb, plant, TBP, V } from './helpers-op06g3.ts';
import { buff } from './helpers-op11g1.ts';
import { finishBattle } from './helpers-w4sb.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'OP06-083';
const AB = 'negate-self';
const CERBERUS = TBP.c2; // another {Thriller Bark Pirates} Character
const oars = (g: TestGame) => g.find('p1', 'characters', ID);
const canAttack = (g: TestGame) =>
  g
    .legal()
    .some((a) => a.type === 'attack' && a.attacker === oars(g) && a.target === g.leader('p2'));
const start = (chars: string[] = [ID, CERBERUS], p2: object = {}) => mk({ characters: chars }, p2);

describe('OP06-083 Oars', () => {
  it('cannot attack', () => {
    const g = start();
    expect(canAttack(g)).toBe(false);
  });

  it("[Activate: Main] K.O. 1 of your {Thriller Bark Pirates} Characters: Oars's effect is negated this turn, so he can attack", () => {
    const g = start();
    activate(g, oars(g), AB);
    pick(g, [g.find('p1', 'characters', CERBERUS)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(canAttack(g)).toBe(true);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(canAttack(g)).toBe(false);
  });

  it('Oars is himself a {Thriller Bark Pirates} Character: he may pay the cost with himself (R10), leaving nothing to negate', () => {
    const g = start([ID]);
    expect(offeredAb(g, oars(g), AB)).toBe(true);
    activate(g, oars(g), AB); // the only candidate is Oars: the cost takes him without a pick
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('only a {Thriller Bark Pirates} Character can be K.O.d for the cost', () => {
    const g = start([ID, V.c1, CERBERUS]);
    activate(g, oars(g), AB);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', CERBERUS))).toBe(true);
  });

  it('QA-OP06 Q40: negating does not reset the power (a +1000 buff stays)', () => {
    const g = start();
    buff(g, oars(g), 1000);
    activate(g, oars(g), AB);
    pick(g, [g.find('p1', 'characters', CERBERUS)]);
    expect(g.power(oars(g))).toBe(8000);
  });

  it('QA-OP06 Q41: a [Banish] Oars was given stays after the negation: no [Trigger] is activated, the Life card is trashed', () => {
    const g = mk(
      { characters: [ID, CERBERUS] },
      { life: ['OP06-058', PURPLE, PURPLE], characters: [] },
    );
    plant(g, 'p1', {
      grant: {
        target: { from: 'characters', owner: 'you', filter: { name: 'Oars' }, pick: { upTo: 1 } },
        keyword: 'Banish',
        duration: 'thisTurn',
      },
    });
    pick(g, [oars(g)]);
    activate(g, oars(g), AB);
    pick(g, [g.find('p1', 'characters', CERBERUS)]);
    g.act({ type: 'attack', attacker: oars(g), target: g.leader('p2') });
    finishBattle(g);
    expect(dec(g)?.kind).toBe('main');
    expect(g.life('p2')).toBe(2);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual(['OP06-058']);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
  });

  it('QA-OP06 Q42, Q43 (as worded for a negated Character): it can still be targeted, and it is not "no base effect"', () => {
    const g = start();
    activate(g, oars(g), AB);
    pick(g, [g.find('p1', 'characters', CERBERUS)]);
    plant(g, 'p1', {
      power: {
        target: { from: 'characters', owner: 'you', pick: { upTo: 1 } },
        amount: 1000,
        duration: 'thisTurn',
      },
    });
    expect(canPick(g, oars(g))).toBe(true);
    pick(g, [oars(g)]);
    plant(g, 'p1', {
      power: {
        target: {
          from: 'characters',
          owner: 'you',
          filter: { hasBaseEffect: false },
          pick: { upTo: 1 },
        },
        amount: 1000,
        duration: 'thisTurn',
      },
    });
    expect(canPick(g, oars(g))).toBe(false);
  });

  it('QA-OP06 Q56: played this turn, Oars still cannot attack after the negation', () => {
    const g = mk({ hand: [ID], characters: [CERBERUS], costArea: dn(10) }, {});
    play(g, ID);
    activate(g, oars(g), AB);
    pick(g, [g.find('p1', 'characters', CERBERUS)]);
    expect(canAttack(g)).toBe(false);
    expectDecision(g, 'main', 'p1');
  });
});
