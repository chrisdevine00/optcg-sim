/** OP04-035 Spiderweb. */
import { describe, expect, it } from 'vitest';
import {
  at,
  BLK,
  canPick,
  counterStep,
  dec,
  endCounter,
  expectDecision,
  mk,
  none,
  offeredAb,
  passBlock,
  pick,
  rested,
  takeDamage,
  triggerGame,
  useCounter,
  V,
  type Chars,
} from './helpers-op04g2.ts';

const ID = 'OP04-035';

describe('OP04-035 Spiderweb', () => {
  const battle = (p1chars: Chars = [rested(V.c1), V.c2]) =>
    counterStep(
      { leader: 'ST03-001', hand: [ID], characters: p1chars, costArea: { active: 2, rested: 0 } },
      {},
      V.c4,
    );

  it('[Counter]: +4000 to a Leader or Character during this battle, then sets a Character as active', () => {
    const g = battle();
    useCounter(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    // Then: set up to 1 of your Characters as active (only the rested one needs it).
    expectDecision(g, 'choose', 'p1');
    pick(g, [at(g, 'p1', 'characters', V.c1)]);
    expect(g.card(at(g, 'p1', 'characters', V.c1)).rested).toBe(false);
    endCounter(g);
    expect(g.life('p1')).toBe(3); // 9000 beats the 6000 attacker
  });

  it('"up to 1": the +4000 may be skipped and the Character is still set active', () => {
    const g = battle();
    useCounter(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    pick(g, [at(g, 'p1', 'characters', V.c1)]);
    expect(g.card(at(g, 'p1', 'characters', V.c1)).rested).toBe(false);
  });

  it('the +4000 lasts only through this battle', () => {
    const g = battle();
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    none(g);
    endCounter(g);
    takeDamage(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q26: setting the attacked Character active does not nullify the attack', () => {
    const g = mk(
      { hand: [ID], characters: [rested(V.c2)], costArea: { active: 2, rested: 0 } },
      { characters: [V.c4] },
      {
        turn: 4,
        activePlayer: 'p2',
      },
    );
    g.act({
      type: 'attack',
      attacker: at(g, 'p2', 'characters', V.c4),
      target: at(g, 'p1', 'characters', V.c2),
    });
    passBlock(g);
    useCounter(g, ID);
    pick(g, [g.leader('p1')]); // the +4000 goes to the Leader, not the attacked Character
    pick(g, [at(g, 'p1', 'characters', V.c2)]);
    expect(g.card(at(g, 'p1', 'characters', V.c2)).rested).toBe(false);
    endCounter(g);
    // The attack went on: 4000 against 6000, the Character is K.O.'d although it is active.
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('Q27: a [Blocker] set active by it cannot block this battle (the Block Step is over)', () => {
    const g = counterStep(
      {
        leader: 'ST03-001',
        hand: [ID],
        characters: [rested(BLK.c2)],
        costArea: { active: 2, rested: 0 },
      },
      {},
      V.c4,
    );
    useCounter(g, ID);
    none(g);
    pick(g, [at(g, 'p1', 'characters', BLK.c2)]);
    endCounter(g);
    expect(dec(g)?.kind).not.toBe('block');
    takeDamage(g);
    expect(g.life('p1')).toBe(2);
  });

  it('[Trigger]: +2000 to your Leader during this turn', () => {
    const g = triggerGame(ID, {});
    g.act({ type: 'trigger', activate: true });
    if (dec(g)?.kind === 'choose') pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('cannot be played from the hand in the Main Phase (a [Counter] timing only)', () => {
    const g = mk({ hand: [ID], characters: [V.c2] });
    expect(offeredAb(g, g.find('p1', 'hand', ID), 'counter')).toBe(false);
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', ID)),
    ).toBe(false);
  });
});
