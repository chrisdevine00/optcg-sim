/**
 * OP03-040 Nami (Leader, Blue, 5000, 5 Life, {East Blue}).
 * "When your deck is reduced to 0, you win the game instead of losing, according to the rules.
 * [DON!! x1] When this Leader's attack deals damage to your opponent's Life, you may trash 1 card
 * from the top of your deck."
 * Q&A: the Life is checked first, then this effect, then the [Trigger] of the Life card (if any).
 */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import {
  act,
  answerOptional,
  answerTrigger,
  charIds,
  deckIds,
  deckOfN,
  defendNothing,
  finish,
  hitGame,
  hitLeader,
  kind,
  pos,
  SCN,
  times,
  trashIds,
} from './helpers-op03-ind-g6.ts';

const NAMI = 'OP03-040';
const BUGGY = 'EB02-018'; // Green, cost 4. [On Play] If no other [Buggy], up to 1 Leader gains [Double Attack].

const game = (o: Parameters<typeof hitGame>[2] = {}) => hitGame(NAMI, true, o);

describe('OP03-040 Nami: [DON!! x1] when its attack deals damage, may trash 1 from the deck top', () => {
  it('with 1 DON!! given, a damaging attack offers the effect; yes trashes exactly 1 deck card', () => {
    const g = game();
    hitLeader(g, g.leader('p1'));
    expect(kind(g)).toBe('optional');
    answerOptional(g, true);
    expect(trashIds(g)).toEqual([SCN.weevil]);
    expect(deckIds(g)).toHaveLength(11);
    finish(g);
    expect(g.life('p2')).toBe(2);
  });

  it('"you may": declining trashes nothing', () => {
    const g = game();
    hitLeader(g, g.leader('p1'));
    answerOptional(g, false);
    finish(g);
    expect(trashIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(12);
    expect(g.life('p2')).toBe(2);
  });

  it('the card trashed is the top card of the deck', () => {
    const deck = [SCN.c3, SCN.c4, ...deckOfN(10)];
    const g = game({ deck });
    hitLeader(g, g.leader('p1'));
    answerOptional(g, true);
    expect(trashIds(g)).toEqual([SCN.c3]);
    expect(deckIds(g)[0]).toBe(SCN.c4);
  });

  it('without a DON!! given there is no effect: the hit lands and nothing is offered', () => {
    const g = game({ don: 0 });
    hitLeader(g, g.leader('p1'));
    finish(g);
    expect(g.life('p2')).toBe(2);
    expect(trashIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(12);
  });

  it('a blocked attack deals no damage to Life, so the effect does not fire', () => {
    const g = game({ p2chars: [SCN.blocker] });
    act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    expect(kind(g)).toBe('block');
    act(g, { type: 'block', blocker: g.find('p2', 'characters', SCN.blocker) });
    finish(g);
    expect(g.life('p2')).toBe(3);
    expect(trashIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(12);
  });

  it('an attack stopped by a Counter deals no damage, so the effect does not fire', () => {
    // Nami has 6000 with the DON!!; two Counters of +1000 on a 5000 Leader make 7000.
    const g = game({ p2hand: ['OP02-060', 'OP02-060'] });
    act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    act(g, { type: 'block', blocker: null });
    expect(kind(g)).toBe('counter');
    act(g, { type: 'counter', card: g.find('p2', 'hand', 'OP02-060', 0), target: g.leader('p2') });
    act(g, { type: 'counter', card: g.find('p2', 'hand', 'OP02-060', 0), target: g.leader('p2') });
    finish(g);
    expect(g.life('p2')).toBe(3);
    expect(trashIds(g)).toEqual([]);
  });

  it('an attack on a Character deals no damage to Life, so the effect does not fire', () => {
    const g = game({ p2chars: [{ card: SCN.c1, rested: true }] });
    act(g, {
      type: 'attack',
      attacker: g.leader('p1'),
      target: g.find('p2', 'characters', SCN.c1),
    });
    defendNothing(g);
    finish(g);
    expect(g.life('p2')).toBe(3);
    expect(trashIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(12);
  });

  it('Q&A: the effect resolves before the [Trigger] of the Life card; both then happen', () => {
    const g = game({ life: [SCN.speed, SCN.c1, SCN.c1] });
    hitLeader(g, g.leader('p1'));
    expect(kind(g)).toBe('optional'); // Nami's effect first, not the defender's [Trigger]
    answerOptional(g, true);
    expect(trashIds(g)).toEqual([SCN.weevil]);
    expect(kind(g)).toBe('trigger');
    answerTrigger(g, true);
    finish(g);
    expect(charIds(g, 'p2')).toContain(SCN.speed);
  });

  it('[Double Attack] (given by Buggy): 2 damage, and the effect is offered for the attack', () => {
    const g = pos(
      {
        leader: { card: NAMI, don: 1 },
        hand: [BUGGY],
        deck: deckOfN(12),
        costArea: { active: 9, rested: 0 },
      },
      { life: times(4, SCN.c1), deck: deckOfN(10) },
    );
    act(g, { type: 'playCard', card: g.find('p1', 'hand', BUGGY) });
    for (let i = 0; i < 8 && kind(g) !== 'main'; i++) {
      const pay = g.legal().find((a) => a.type === 'pick' || a.type === 'optional');
      if (!pay) break;
      g.act(pay);
    }
    expect(kind(g)).toBe('main');
    hitLeader(g, g.leader('p1'));
    let prompts = 0;
    for (let i = 0; i < 8; i++) {
      if (kind(g) === 'optional') {
        answerOptional(g, true);
        prompts++;
      } else if (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
      else break;
    }
    expect(g.life('p2')).toBe(2);
    expect(prompts).toBeGreaterThanOrEqual(1);
    expect(trashIds(g)).toHaveLength(prompts);
  });

  it('deck rule: when the deck is reduced to 0, Nami’s controller wins instead of losing', () => {
    const g = game({ deck: [SCN.c3] });
    hitLeader(g, g.leader('p1'));
    answerOptional(g, true);
    expect(deckIds(g)).toHaveLength(0);
    expect(queries.result(g.state)).toEqual(expect.objectContaining({ winner: 'p1' }));
  });
});
