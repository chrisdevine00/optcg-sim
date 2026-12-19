/**
 * OP07-101 Shaka (Character, Yellow, cost 5, 6000, Counter +1000, types Scientist / Egghead).
 *
 * Card text (cards/data):
 *   "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 *    target of the attack.)"
 *   "[Trigger] If your Leader is [Vegapunk], play this card."
 *
 * Rules: CR 10-1-4-1 [Blocker]: resting it redirects the attack; a rested card cannot block.
 * A [Trigger] with an unmet condition does nothing and the card is trashed (RL-25).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, decision, fill, passBlock } from '../helpers.ts';
import { LEAD, RED, settleYes, side, theirTurn, VAN } from './kit.ts';
import { C, LD } from './helpers-op07-ind-g4.ts';

function onField(extra: Partial<{ rested: boolean }> = {}) {
  const g = theirTurn(
    side(LD.vegapunk, VAN.mohji, { characters: [{ card: C.shaka, ...extra }] }),
    side(LEAD.luffy, RED, { characters: [VAN.thatch, VAN.sai] }),
  );
  return g;
}

describe('OP07-101 Shaka: [Blocker]', () => {
  it('it has [Blocker] and is offered as a blocker against an attack on the Leader', () => {
    const g = onField();
    const shaka = g.find('p1', 'characters', C.shaka);
    expect(g.card(shaka).keywords).toContain('Blocker');
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([shaka]);
  });

  it('blocking rests Shaka and makes it the new target: the Leader takes no damage', () => {
    const g = onField();
    const shaka = g.find('p1', 'characters', C.shaka);
    attack(g, g.find('p2', 'characters', VAN.sai), g.leader('p1'));
    act(g, { type: 'block', blocker: shaka });
    expect(g.card(shaka).rested).toBe(true);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
    // Sai (4000) does not beat Shaka (6000): Shaka stays on the field.
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('a stronger attacker (Thatch 8000) K.O.s the blocking Shaka (6000)', () => {
    const g = onField();
    const shaka = g.find('p1', 'characters', C.shaka);
    attack(g, g.find('p2', 'characters', VAN.thatch), g.leader('p1'));
    act(g, { type: 'block', blocker: shaka });
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.shaka]);
    expect(g.life('p1')).toBe(4);
  });

  it('a rested Shaka cannot block', () => {
    const g = onField({ rested: true });
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('the block is optional: declining takes the hit on the Leader', () => {
    const g = onField();
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)?.kind).toBe('trigger');
    expect(g.card(g.find('p1', 'characters', C.shaka)).rested).toBe(false);
  });
});

describe('OP07-101 Shaka: [Trigger] if your Leader is [Vegapunk], play this card', () => {
  function trig(leader: string) {
    const g = theirTurn(
      side(leader, VAN.mohji, { life: [C.shaka, ...fill(VAN.mohji, 2)] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('with a [Vegapunk] Leader, activating plays Shaka (active)', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    const shaka = g.find('p1', 'characters', C.shaka);
    expect(g.card(shaka).rested).toBe(false);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('with another Leader the Trigger does nothing and Shaka is trashed', () => {
    const g = trig(LD.lucci);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.shaka]);
  });

  it('declining the Trigger adds Shaka to hand', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.shaka]);
  });
});
