/**
 * OP05-026 Sarquiss (Character, Green, cost 4, 4000, Counter +1000, Bellamy Pirates).
 *
 * Card text: "[DON!! x1][When Attacking][Once Per Turn] You may rest 1 of your Characters with a cost
 * of 3 or more: Set this Character as active."
 */
import { describe, expect, it } from 'vitest';
import { attack, noDefence } from '../helpers.ts';
import { accept, choices, decline, kind, offered, payWith, VAN } from './kit.ts';
import { mg, SC } from './helpers-op05-ind-g1.ts';

const SARQ = 'OP05-026';

function game(don: number, others: (string | { card: string; rested: boolean })[]) {
  return mg(SC.kid, { characters: [{ card: SARQ, don }, ...others] }, {});
}
const sarq = (g: ReturnType<typeof game>) => g.find('p1', 'characters', SARQ);

/** Attack the opposing Leader and say yes to the "you may" if it is offered. */
function attackAndUse(g: ReturnType<typeof game>) {
  attack(g, sarq(g), g.leader('p2'));
  if (offered(g, 'p1')) accept(g);
}

describe('OP05-026 Sarquiss: [DON!! x1][When Attacking][Once Per Turn] rest a cost-3+ Character: set this Character active', () => {
  it('resting Marco (cost 3, the boundary) sets Sarquiss active again', () => {
    const g = game(1, [VAN.marco]);
    attackAndUse(g);
    payWith(g, [g.find('p1', 'characters', VAN.marco)]);
    expect(g.card(g.find('p1', 'characters', VAN.marco)).rested).toBe(true);
    expect(g.card(sarq(g)).rested).toBe(false);
  });

  it('only a Character with cost 3 or more can be rested for the cost (Sai, cost 2, is not)', () => {
    const g = game(1, [VAN.marco, VAN.sai]);
    attackAndUse(g);
    // The only legal cost is Marco: the engine may ask or settle it; Sai is never offered.
    expect(choices(g)).not.toContain(g.find('p1', 'characters', VAN.sai));
    payWith(g, [g.find('p1', 'characters', VAN.marco)]);
    expect(g.card(g.find('p1', 'characters', VAN.sai)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', VAN.marco)).rested).toBe(true);
    expect(g.card(sarq(g)).rested).toBe(false);
  });

  it('a rested cost-3+ Character cannot pay the cost: Hajrudin (active) is the one rested', () => {
    const g = game(1, [{ card: VAN.marco, rested: true }, VAN.hajrudin]);
    attackAndUse(g);
    expect(choices(g)).not.toContain(g.find('p1', 'characters', VAN.marco));
    payWith(g, [g.find('p1', 'characters', VAN.hajrudin)]);
    expect(g.card(g.find('p1', 'characters', VAN.hajrudin)).rested).toBe(true);
    expect(g.card(sarq(g)).rested).toBe(false);
  });

  it('declining the "you may" leaves Sarquiss rested and Marco active', () => {
    const g = game(1, [VAN.marco]);
    attack(g, sarq(g), g.leader('p2'));
    if (offered(g, 'p1')) decline(g);
    expect(g.card(sarq(g)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', VAN.marco)).rested).toBe(false);
  });

  it('without a DON!! given to Sarquiss the effect does not trigger', () => {
    const g = game(0, [VAN.marco]);
    attack(g, sarq(g), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(false);
    expect(kind(g)).toBe('block');
    expect(g.card(sarq(g)).rested).toBe(true);
  });

  it('with no eligible Character to rest, Sarquiss stays rested', () => {
    const g = game(1, [VAN.sai]);
    attack(g, sarq(g), g.leader('p2'));
    if (offered(g, 'p1')) decline(g);
    expect(g.card(sarq(g)).rested).toBe(true);
  });

  it('[Once Per Turn]: after the first battle the second attack does not offer the effect again', () => {
    const g = game(1, [VAN.marco, VAN.hajrudin]);
    attackAndUse(g);
    payWith(g, [g.find('p1', 'characters', VAN.marco)]);
    noDefence(g);
    expect(kind(g)).toBe('main');
    attack(g, sarq(g), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(false);
    expect(g.card(sarq(g)).rested).toBe(true);
  });

  it('being active again, Sarquiss can attack a second time this turn', () => {
    const g = game(1, [VAN.marco]);
    attackAndUse(g);
    payWith(g, [g.find('p1', 'characters', VAN.marco)]);
    noDefence(g);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === sarq(g))).toBe(true);
  });

  it('Sarquiss does not have to be the Leader attack: it works when attacking a rested Character too', () => {
    const g = mg(
      SC.kid,
      { characters: [{ card: SARQ, don: 1 }, VAN.marco] },
      { characters: [{ card: VAN.sai, rested: true }] },
    );
    attack(g, sarq(g), g.find('p2', 'characters', VAN.sai));
    expect(offered(g, 'p1')).toBe(true);
  });
});
