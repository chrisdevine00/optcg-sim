/**
 * OP07-018 KEEP OUT (Event, Red, cost 1, types Revolutionary Army / Impel Down).
 *
 * Card text (cards/data):
 *   "[Counter] Up to 1 of your [Revolutionary Army] type Characters gains +2000 power until the end
 *    of your next turn."  [Trigger] "Activate this card's [Counter] effect."
 *
 * Rulings: QA OP07-002 (Ain): KEEP OUT's +2000 on the opponent's turn lasts "until the end of my
 * opponent's next turn" (i.e. through the controller's next turn); rulings.md (ST10-016): "until
 * the end of your next turn" runs until it has become your turn again and that turn has ended.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, endTurn, fill, passBlock } from '../helpers.ts';
import {
  canCounterWith,
  chooseIfAsked,
  donOf,
  eventCounterTargets,
  myTurn,
  settleYes,
  sortedIds,
  theirTurn,
  useCounter,
} from './kit.ts';
import { CARD, LEAD, RED, rested, side, VAN } from './helpers-op07-ind-g5.ts';

/** p1 (Dragon, Revolutionary Army) defends with KEEP OUT in hand; p2 attacks with `attacker`. */
function counterGame(chars: string[] = [rested(CARD.hack)], active = 3) {
  return theirTurn(
    side(CARD.dragon, RED, {
      hand: [CARD.keepOut],
      costArea: { active, rested: 0 },
      characters: chars,
    }),
    side(LEAD.luffy, RED, { characters: [VAN.hajrudin] }),
  );
}

function attackHack(g: ReturnType<typeof counterGame>) {
  attack(g, g.find('p2', 'characters', VAN.hajrudin), g.find('p1', 'characters', CARD.hack));
  passBlock(g);
}

describe('OP07-018 KEEP OUT: [Counter] +2000 to a {Revolutionary Army} Character', () => {
  it('happy path: Hack (5000) survives a 6000 attacker with +2000; cost 1 DON!! paid; the Event is trashed', () => {
    const g = counterGame();
    const hack = g.find('p1', 'characters', CARD.hack);
    attackHack(g);
    useCounter(g, g.find('p1', 'hand', CARD.keepOut), hack);
    chooseIfAsked(g, [hack]);
    expect(g.power(hack)).toBe(7000);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([CARD.hack]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([CARD.keepOut]);
  });

  it('control: without the Event the same 6000 attack K.O.s the 5000 Hack', () => {
    const g = counterGame();
    attackHack(g);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('only a {Revolutionary Army} Character is a target: not a non-RA Character, not the (RA) Leader', () => {
    const g = counterGame([rested(CARD.hack), VAN.marco]);
    attackHack(g);
    const targets = eventCounterTargets(g, g.find('p1', 'hand', CARD.keepOut));
    expect(targets).toEqual([g.find('p1', 'characters', CARD.hack)]);
    expect(targets).not.toContain(g.leader('p1'));
  });

  it('the +2000 given on the opponent’s turn lasts through the owner’s next turn and ends with it (QA OP07-002)', () => {
    const g = counterGame();
    const hack = g.find('p1', 'characters', CARD.hack);
    attackHack(g);
    useCounter(g, g.find('p1', 'hand', CARD.keepOut), hack);
    chooseIfAsked(g, [hack]);
    act(g, { type: 'endCounter' });
    expect(g.power(hack)).toBe(7000); // still the opponent's turn
    endTurn(g); // p2 ends their turn: p1's turn begins
    expect(decision(g)?.player).toBe('p1');
    expect(g.power(hack)).toBe(7000);
    endTurn(g); // p1's turn ends: the effect is over
    expect(g.power(hack)).toBe(5000);
  });

  it('"up to 1": with two Revolutionary Army Characters only the chosen one is boosted', () => {
    const g = counterGame([rested(CARD.hack), CARD.hack]);
    const [h1, h2] = g.zone('p1', 'characters').map((c) => c.instance);
    attack(g, g.find('p2', 'characters', VAN.hajrudin), h1!);
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', CARD.keepOut), h1!);
    chooseIfAsked(g, [h1!]);
    expect(g.power(h1!)).toBe(7000);
    expect(g.power(h2!)).toBe(5000);
  });

  it('cost: with no active DON!! the Counter cannot be used', () => {
    const g = counterGame([rested(CARD.hack)], 0);
    attackHack(g);
    expect(canCounterWith(g, g.find('p1', 'hand', CARD.keepOut))).toBe(false);
  });

  it('it is a [Counter] Event: it cannot be played from hand in the Main Phase', () => {
    const g = myTurn(
      side(CARD.dragon, RED, { hand: [CARD.keepOut], characters: [CARD.hack] }),
      side(LEAD.luffy, RED),
    );
    const id = g.find('p1', 'hand', CARD.keepOut);
    expect(g.legal().some((a) => a.type === 'playCard' && a.card === id)).toBe(false);
  });
});

describe('OP07-018 KEEP OUT: [Trigger] activate the [Counter] effect', () => {
  it('trigger from Life: chooses a Revolutionary Army Character, +2000 until the end of p1’s next turn', () => {
    const g = theirTurn(
      side(CARD.dragon, RED, { life: [CARD.keepOut, ...fill(RED, 3)], characters: [CARD.hack] }),
      side(LEAD.luffy, RED),
    );
    const hack = g.find('p1', 'characters', CARD.hack);
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    chooseIfAsked(g, [hack]);
    settleYes(g, 'p1');
    expect(g.power(hack)).toBe(7000);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([CARD.keepOut]);
    endTurn(g);
    expect(g.power(hack)).toBe(7000);
    endTurn(g);
    expect(g.power(hack)).toBe(5000);
  });

  it('trigger with no Revolutionary Army Character: nothing is boosted and the game goes on', () => {
    const g = theirTurn(
      side(CARD.dragon, RED, { life: [CARD.keepOut, ...fill(RED, 3)], characters: [VAN.marco] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(g.power(g.find('p1', 'characters', VAN.marco))).toBe(5000);
  });
});
