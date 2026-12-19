/** OP03-001 Portgas.D.Ace (Leader). QA-OP03 Q1 to Q6 (Q4 superseded by QA-OP17). */
import { describe, expect, it } from 'vitest';
import {
  dec,
  endCounter,
  expectDecision,
  game,
  hand,
  none,
  passBlock,
  pick,
  takeDamage,
  trash,
  V,
} from './helpers.ts';
import { EVENT, finishBattle, oppAttack, PLAIN_BLUE, STAGE, rested } from './helpers-op03g1.ts';

const ID = 'OP03-001';
const mine = (hand: string[], extra: object = {}) =>
  game({ leader: ID, hand, ...extra }, { leader: PLAIN_BLUE, characters: [V.c3] });
const attack = (g: ReturnType<typeof mine>) =>
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });

describe('OP03-001 Portgas.D.Ace', () => {
  it('when this Leader attacks: trash any number of Event or Stage cards, +1000 power for each, during the battle (Q1: before the Blocker and Counter)', () => {
    const g = mine([EVENT, STAGE, V.c1]);
    attack(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', EVENT), g.find('p1', 'hand', STAGE)]);
    expect(trash(g, 'p1').sort()).toEqual([EVENT, STAGE].sort());
    expect(g.power(g.leader('p1'))).toBe(7000);
    expectDecision(g, 'block', 'p2'); // the effect resolved before the opponent's Blocker
    passBlock(g);
    endCounter(g);
    takeDamage(g);
    expect(g.power(g.leader('p1'))).toBe(5000); // the bonus ended with the battle
  });

  it('only Event and Stage cards may be trashed (a Character in the hand is not offered)', () => {
    const g = mine([V.c1, EVENT]);
    attack(g);
    const offered = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(offered).toEqual([g.find('p1', 'hand', EVENT)]);
  });

  it('"any number": choosing none is the decline and gives no power', () => {
    const g = mine([EVENT, STAGE]);
    attack(g);
    none(g);
    expect(hand(g, 'p1').sort()).toEqual([EVENT, STAGE].sort());
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('may trash just one of several', () => {
    const g = mine([EVENT, STAGE]);
    attack(g);
    pick(g, [g.find('p1', 'hand', STAGE)]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(hand(g, 'p1')).toEqual([EVENT]);
  });

  it('with an empty hand there is nothing to ask', () => {
    const g = mine([]);
    attack(g);
    expectDecision(g, 'block', 'p2');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('when this Leader is attacked (Q2): asked before the Counter Step, and the power counts in the battle', () => {
    const g = oppAttack({ leader: ID, hand: [EVENT, V.c1] });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', EVENT)]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(dec(g)?.kind).toBe('block');
  });

  it('QA-OP03 Q4 (superseded by QA-OP17 OP17-040): "attacked" activates with [On Your Opponent\'s Attack], so before the [Blocker] can redirect the attack', () => {
    const g = oppAttack({ leader: ID, hand: [EVENT], characters: [V.c2] }, [V.c7]);
    expectDecision(g, 'choose', 'p1'); // asked before the block decision
    pick(g, [g.find('p1', 'hand', EVENT)]);
    expectDecision(g, 'block', 'p1');
  });

  it('Q3: the opponent\'s [When Attacking] effects activate first, then this "is attacked" effect', () => {
    const g = game(
      { leader: ID, hand: [EVENT], characters: [V.c1] },
      { leader: PLAIN_BLUE, characters: [{ card: 'OP03-011', don: 1 }] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', 'OP03-011'),
      target: g.leader('p1'),
    });
    // Blamenco's [When Attacking] (the turn player's) is asked first.
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expectDecision(g, 'choose', 'p1'); // then Ace's effect
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(1000);
  });

  it('Q5: once the Counter Step has begun the effect can no longer be used', () => {
    const g = oppAttack({ leader: ID, hand: [EVENT], characters: [V.c2] });
    none(g);
    passBlock(g);
    expectDecision(g, 'counter', 'p1');
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
    endCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q6: not when one of your Characters is attacked', () => {
    const g = game(
      { leader: ID, hand: [EVENT], characters: [rested(V.c3)] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', V.c3),
    });
    expectDecision(g, 'block', 'p1');
    finishBattle(g);
    expect(hand(g, 'p1')).toEqual([EVENT]);
  });
});
